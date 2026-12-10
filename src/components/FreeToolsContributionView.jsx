import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AGE_RELAXATION_CATEGORIES, RAILWAY_PAY_LEVELS, calculateRailwaySalary, evaluateRailwayAgeEligibility } from '../utils/ageAndSalaryCalculator';
import { RRB_ZONE_SEO_ENTRIES } from '../data/seoExpansionData';
import { supabase } from '../lib/supabaseClient';

const UPDATED = '11 December 2026';
export const FREE_TOOL_KEYS = [
  'tools/free-railway-tools','tools/railway-eligibility-checker','tools/railway-salary-calculator',
  'tools/railway-marks-normalisation-calculator','tools/rrb-zone-finder','tools/railway-typing-test',
  'contribute','open-question-bank',
];
export const isFreeToolsRoute = (k='') => FREE_TOOL_KEYS.includes(String(k).replace(/^hi\//,''));

const TOOLS = [
  ['tools/railway-eligibility-checker','Umr & Yogyata Checker','उम्र और योग्यता जाँच','DOB, padhai aur category se dekho kaunsi railway naukri ke liye layak ho.'],
  ['tools/railway-salary-calculator','Railway Salary Calculator','रेलवे सैलरी कैलकुलेटर','Post aur pay level se andaz ki in-hand tankhwah ka hisaab.'],
  ['tools/railway-marks-normalisation-calculator','Marks & Normalisation Calculator','मार्क्स और नॉर्मलाइज़ेशन','Sahi-galat se raw score aur normalisation ka imaandaar andaz.'],
  ['tools/rrb-zone-finder','RRB Zone Finder','अपना RRB ज़ोन खोजो','Apna rajya chuno, paas wala RRB zone aur uska page dekho.'],
  ['tools/railway-typing-test','Typing Test + CBAT','टाइपिंग टेस्ट + CBAT','60 second typing speed aur accuracy, bina login.'],
  ['contribute','Sawal Sudharo, Point Pao','सवाल सुधारो, पॉइंट पाओ','Galti sudharo, naya sawal ya notes bhejo, review ke baad point pao.'],
  ['open-question-bank','Open Question Bank','खुला सवाल बैंक','Teacher/blog ke liye khule PYQ, naam aur link ke saath istemal karo.'],
];

function Share({text,path}) {
  const url = `https://railwayprep.com${path}`;
  const msg = encodeURIComponent(`${text}\n${url}`);
  return <div className="flex flex-wrap gap-2">
    <a className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-bold" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${msg}`}>WhatsApp share</a>
    <a className="px-3 py-2 rounded-lg bg-sky-600 text-white text-sm font-bold" target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}>Telegram share</a>
  </div>;
}
function Cta({nav,lang,shareText,path}) {
  return <section className="rounded-2xl border border-orange-500/40 bg-orange-500/10 p-5 space-y-3">
    <h2 className="text-xl font-black text-white">{lang==='hi'?'अब फ्री मॉक दो':'Ab free mock do'}</h2>
    <p className="text-sm text-slate-300">Bina login pehla mock shuru karo. Pasand aaye to PRO sirf ₹49/poora saal, saare exams, koi auto-debit nahi.</p>
    <div className="flex flex-wrap gap-2">
      <button onClick={()=>nav('mock-tests')} className="px-4 py-2.5 rounded-xl bg-[#F06414] text-white font-black">Free mock shuru karo</button>
      <button onClick={()=>nav('pricing')} className="px-4 py-2.5 rounded-xl border border-slate-500 text-white font-bold">PRO ₹49/year dekho</button>
    </div>
    {shareText && <Share text={shareText} path={path} />}
  </section>;
}
const inp = 'w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2.5 text-white';
const card = 'rounded-2xl border border-slate-700 bg-slate-900/70 p-5 space-y-4';

const EDU = [['10th','10th pass',1],['12th','12th pass',2],['iti','10th + ITI',3],['diploma','Diploma / Engineering',4],['graduate','Graduate',5],['btech','B.Tech / B.Sc (Engg/Science)',6]];
const EDU_REQ = {
  'RRB ALP (CEN 01/2026)':[3,'10th + ITI / Diploma'], 'RRB Technician Gr-III':[3,'10th + ITI'],
  'RRB Technician Gr-I':[4,'Diploma / B.Sc / Engineering'], 'RRB NTPC (UG 12th)':[2,'12th pass'],
  'RRB NTPC (Graduate)':[5,'Graduate'], 'RRB Group D (Level-1)':[1,'10th pass'],
  'RPF Constable':[1,'10th pass'], 'RPF Sub-Inspector':[5,'Graduate'],
};
function Eligibility({lang,nav}) {
  const [dob,setDob]=useState(''); const [edu,setEdu]=useState('12th'); const [cat,setCat]=useState('UR');
  const res = useMemo(()=>dob?evaluateRailwayAgeEligibility(dob,'2026-07-01',cat):null,[dob,cat]);
  const eduLevel = EDU.find(e=>e[0]===edu)?.[2]||1;
  return <div className="space-y-5"><div className={card}>
    <div className="grid sm:grid-cols-3 gap-3">
      <label className="text-sm text-slate-300">Janm tareekh (DOB)<input type="date" className={inp} value={dob} onChange={e=>setDob(e.target.value)} /></label>
      <label className="text-sm text-slate-300">Padhai (Education)<select className={inp} value={edu} onChange={e=>setEdu(e.target.value)}>{EDU.map(e=><option key={e[0]} value={e[0]}>{e[1]}</option>)}</select></label>
      <label className="text-sm text-slate-300">Category<select className={inp} value={cat} onChange={e=>setCat(e.target.value)}>{AGE_RELAXATION_CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.label} (+{c.years} saal)</option>)}</select></label>
    </div>
    <p className="text-xs text-slate-400">Umr ka hisaab 1 July 2026 ki tareekh par hai. Last updated: {UPDATED}. Ye sirf margdarshan hai — form bharne se pehle official notification se confirm karein.</p>
    {res && <div className="space-y-2"><p className="font-bold text-white">Aapki umr: {res.age.years} saal {res.age.months} mahine {res.age.days} din</p>
      {res.rows.map(r=>{const req=EDU_REQ[r.exam]||[1,'']; const ok=r.status==='eligible'&&eduLevel>=req[0];
        return <div key={r.exam} className="flex flex-wrap justify-between gap-2 rounded-xl bg-slate-800 p-3 text-sm">
          <span className="text-slate-200"><b>{r.exam}</b> — {r.post}<br/><span className="text-slate-400">Chahiye: {req[1]} • Umr {r.minAge}–{r.allowedMax} saal</span></span>
          <span className={ok?'text-emerald-300 font-black':'text-amber-300 font-bold'}>{ok?'✓ Layak lagte ho':r.status!=='eligible'?(r.status==='underage'?'Umr kam hai':'Umr zyada hai'):'Padhai kam hai'}</span>
        </div>;})}
    </div>}
  </div><Cta nav={nav} lang={lang} path="/tools/railway-eligibility-checker" shareText="Maine RailwayPrep par apni railway naukri ki yogyata check ki — tum bhi bina login check karo:" /></div>;
}
function Salary({lang,nav}) {
  const [level,setLevel]=useState('level1'); const [city,setCity]=useState('Y'); const [da,setDa]=useState(53);
  const r = useMemo(()=>calculateRailwaySalary({payLevelId:level,cityClass:city,daPercent:Number(da)||0}),[level,city,da]);
  const fmt=n=>'₹'+Number(n||0).toLocaleString('en-IN');
  return <div className="space-y-5"><div className={card}>
    <div className="grid sm:grid-cols-3 gap-3">
      <label className="text-sm text-slate-300">Post / Pay Level<select className={inp} value={level} onChange={e=>setLevel(e.target.value)}>{RAILWAY_PAY_LEVELS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
      <label className="text-sm text-slate-300">Sheher (HRA class)<select className={inp} value={city} onChange={e=>setCity(e.target.value)}><option value="X">X — bada sheher</option><option value="Y">Y — madhyam sheher</option><option value="Z">Z — chhota sheher/gaon</option></select></label>
      <label className="text-sm text-slate-300">DA %<input type="number" className={inp} value={da} onChange={e=>setDa(e.target.value)} /></label>
    </div>
    <div className="rounded-xl bg-slate-800 p-4 space-y-1 text-sm text-slate-200">
      <p className="text-2xl font-black text-white">Andaz in-hand: {fmt(r.estimatedInHand)}/mahina</p>
      <p>Basic {fmt(r.basicPay)} • DA {fmt(r.daAmount)} • HRA {fmt(r.hraAmount)} • Transport {fmt(r.transportAllowance)}{r.runningAllowance?` • Running allowance andaz ${fmt(r.runningAllowance)}`:''}</p>
      <p>Gross andaz {fmt(r.grossSalary)} • NPS/katauti andaz {fmt((r.npsDeduction||0)+(r.miscDeductions||0))}</p>
    </div>
    <p className="text-xs text-slate-400">Ye 7th CPC ke aam hisaab par andaz (estimate) hai, official tankhwah nahi. Asli rakam posting, sheher, DA aur katauti se badal sakti hai. Last updated: {UPDATED}.</p>
  </div><Cta nav={nav} lang={lang} path="/tools/railway-salary-calculator" shareText={`Railway ${r.preset.label} ki andaz in-hand tankhwah ${fmt(r.estimatedInHand)}/mahina — apni post ka hisaab dekho:`} /></div>;
}
function Marks({lang,nav}) {
  const [c,setC]=useState(60); const [w,setW]=useState(20); const [s,setS]=useState(20);
  const total=Math.max(1,Number(c)+Number(w)+Number(s)); const raw=Number(c)-Number(w)/3;
  const lo=Math.max(0,raw-2), hi=Math.min(total,raw+4); const acc=(Number(c)+Number(w))?Math.round(100*Number(c)/(Number(c)+Number(w))):0;
  return <div className="space-y-5"><div className={card}>
    <div className="grid grid-cols-3 gap-3">
      {[['Sahi jawab',c,setC],['Galat jawab',w,setW],['Chhode hue',s,setS]].map(([l,v,f])=><label key={l} className="text-sm text-slate-300">{l}<input type="number" min="0" className={inp} value={v} onChange={e=>f(e.target.value)} /></label>)}
    </div>
    <div className="rounded-xl bg-slate-800 p-4 text-slate-200 space-y-1">
      <p className="text-2xl font-black text-white">Raw score: {raw.toFixed(2)} / {total}</p>
      <p>Accuracy: {acc}% • Negative marking: har galat par −1/3</p>
      <p>Normalisation ke baad imaandaar andaz range: <b>{lo.toFixed(1)} – {hi.toFixed(1)}</b></p>
      <p className="text-xs text-slate-400">Normalisation shift ki mushkil par nirbhar hai; bina sabhi shift ke data ke pakka number ya rank koi nahi bata sakta. Isliye hum range dete hain, jhoothi rank nahi.</p>
    </div>
  </div><Cta nav={nav} lang={lang} path="/tools/railway-marks-normalisation-calculator" shareText={`Mera railway raw score ${raw.toFixed(1)}/${total} aaya — apna hisaab bina login karo:`} /></div>;
}
const STATES=[['Uttar Pradesh (Poorvi — Gorakhpur, Lucknow, Varanasi)','gorakhpur'],['Uttar Pradesh (Prayagraj, Kanpur, Agra, Jhansi)','prayagraj'],['Bihar (Patna side)','patna'],['Bihar (North — Muzaffarpur side)','muzaffarpur'],['Rajasthan','ajmer'],['Madhya Pradesh','bhopal'],['Maharashtra / Goa','mumbai'],['Gujarat','ahmedabad'],['West Bengal (Kolkata side)','kolkata'],['North Bengal','siliguri'],['Jharkhand','ranchi'],['Odisha','bhubaneswar'],['Chhattisgarh','bilaspur'],['Punjab / Haryana / Himachal / Delhi NCR','chandigarh'],['Jammu & Kashmir / Ladakh','jammu-srinagar'],['Assam / North-East','guwahati'],['Karnataka','bengaluru'],['Tamil Nadu / Puducherry','chennai'],['Kerala','thiruvananthapuram'],['Telangana / Andhra Pradesh','secunderabad'],['Malda / North Bengal-Bihar border','malda']];
function Zone({lang,nav}) {
  const [slug,setSlug]=useState('gorakhpur'); const z=RRB_ZONE_SEO_ENTRIES.find(x=>x.slug===slug);
  return <div className="space-y-5"><div className={card}>
    <label className="text-sm text-slate-300">Apna rajya / ilaaka chuno<select className={inp} value={slug} onChange={e=>setSlug(e.target.value)}>{STATES.map(([l,s])=><option key={s+l} value={s}>{l}</option>)}</select></label>
    {z && <div className="rounded-xl bg-slate-800 p-4 space-y-2 text-slate-200">
      <p className="text-xl font-black text-white">{z.name}</p><p className="text-sm">{z.railwayZone} • {z.states}</p>
      <div className="flex flex-wrap gap-2"><button onClick={()=>nav(z.routeKey)} className="px-3 py-2 rounded-lg bg-[#F06414] text-white font-bold text-sm">Is zone ka page dekho</button>
      <a href={z.officialUrl} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg border border-slate-500 text-white text-sm font-bold">Official website</a></div>
      <p className="text-xs text-slate-400">Zone chunna aapka faisla hai; form mein ek hi RRB chunein aur official notification zaroor padhein.</p>
    </div>}
  </div><Cta nav={nav} lang={lang} path="/tools/rrb-zone-finder" shareText="Apna RRB zone bina login khojo:" /></div>;
}
const PASSAGE='Railway exam ki taiyaari ke liye roz thoda thoda padhna sabse achha tareeka hai. Maths ke sawal samay par hal karo, science ke notes dohrao aur galti wali diary mein apni kamzori likho. Mehnat aur dhairya se har student apna lakshya pa sakta hai.';
function Typing({lang,nav}) {
  const [text,setText]=useState(''); const [start,setStart]=useState(null); const [done,setDone]=useState(false);
  useEffect(()=>{ if(!start||done) return; const t=setInterval(()=>{ if(Date.now()-start>=60000) setDone(true); },500); return ()=>clearInterval(t); },[start,done]);
  const secs=start?Math.min(60,Math.max(1,(Date.now()-start)/1000)):0;
  const correct=[...text].filter((ch,i)=>ch===PASSAGE[i]).length;
  const wpm=secs?Math.round((correct/5)/(secs/60)):0; const acc=text.length?Math.round(100*correct/text.length):100;
  return <div className="space-y-5"><div className={card}>
    <p className="rounded-xl bg-slate-800 p-4 text-slate-200 leading-relaxed">{PASSAGE}</p>
    <textarea disabled={done} rows={4} className={inp} placeholder="Yahan type karna shuru karo — ghadi apne aap chalegi (60 second)" value={text}
      onChange={e=>{ if(!start) setStart(Date.now()); setText(e.target.value.slice(0,PASSAGE.length)); if(e.target.value.length>=PASSAGE.length) setDone(true); }} />
    <p className="text-white font-bold">Speed: {wpm} WPM • Accuracy: {acc}% {done?'• Samay khatm / pura ho gaya':''}</p>
    <button onClick={()=>{setText('');setStart(null);setDone(false);}} className="px-3 py-2 rounded-lg border border-slate-500 text-white text-sm font-bold">Dobara try karo</button>
    <p className="text-xs text-slate-400">ALP CBAT ki taiyaari ke liye hamara muft simulator bhi hai: <button className="underline text-orange-300" onClick={()=>nav('tools/alp-cbat-psycho-test')}>CBAT Psycho Test kholo</button></p>
  </div><Cta nav={nav} lang={lang} path="/tools/railway-typing-test" shareText={`Meri typing speed ${wpm} WPM, accuracy ${acc}% — tum bhi bina login test karo:`} /></div>;
}
function Contribute({lang,nav}) {
  const [type,setType]=useState('Galat sawal sudhar'); const [title,setTitle]=useState(''); const [details,setDetails]=useState(''); const [contact,setContact]=useState('');
  const [msg,setMsg]=useState(''); const [busy,setBusy]=useState(false);
  async function submit(e){ e.preventDefault(); setBusy(true); setMsg('');
    try{ const {data}=await supabase.auth.getUser().catch(()=>({data:null}));
      const {error}=await supabase.from('question_reports').insert({
        reporter_id:data?.user?.id||null, reporter_email:data?.user?.email||contact||'Guest Contributor',
        question_uid:`contrib_${Date.now()}`, issue_type:`Contribution: ${type}`,
        issue_note:`${details.trim()}${contact?`\nSampark: ${contact}`:''}`, question_preview:title.trim().slice(0,220), status:'open'});
      if(error) throw error;
      supabase.functions.invoke('telegram-notify',{body:{mode:'report_alert',question_uid:'contribution'}}).catch(()=>{});
      setMsg('Dhanyavaad! Aapka yogdaan review ke liye bhej diya gaya hai. Sahi paaye jaane par point milenge.'); setTitle(''); setDetails('');
    }catch(err){ setMsg('Bhej nahi paaye. Internet check karke dobara try karein, ya support@railwayprep.com par bhejein.'); }
    setBusy(false);
  }
  return <div className="space-y-5">
    <div className="grid sm:grid-cols-2 gap-3">
      {[['Galat sawal sudhar','10 point'],['Hindi anuvaad sudhar','10 point'],['Naya sawal bhejna (jawab + samjhaya hua)','20 point'],['Apne notes bhejna','30 point']].map(([t,p])=>
      <div key={t} className="rounded-2xl border border-slate-700 bg-slate-900/70 p-4"><p className="font-black text-white">{t}</p><p className="text-orange-300 font-bold text-sm">{p} (review ke baad)</p></div>)}
    </div>
    <div className={card}><h2 className="font-black text-white text-lg">Point kaise kaam karenge</h2>
      <ul className="list-disc pl-5 text-sm text-slate-300 space-y-1">
        <li>100 point = PRO ke 7 din muft. Point sirf review mein sahi paaye gaye yogdaan par milte hain.</li>
        <li>Copy kiya hua sawal/notes, galat jawab ya bina source ki jaankari par point nahi milenge.</li>
        <li>Apne shabdon mein samjhaya hua jawab bhejein; official paper ka sawal ho to exam/shift likhein.</li>
        <li>Hafte ke sabse achhe yogdaan dene walon ka naam yahan aur Telegram par aayega.</li>
      </ul>
      <div className="rounded-xl bg-slate-800 p-4 text-sm text-slate-300"><b className="text-white">Is hafte ke top contributor:</b> Abhi koi nahi hai — pehle yogdaan dene wale aap ban sakte hain. Hum jhoothe naam nahi lagate.</div>
    </div>
    <form onSubmit={submit} className={card}>
      <h2 className="font-black text-white text-lg">Yogdaan bhejo</h2>
      <select className={inp} value={type} onChange={e=>setType(e.target.value)}>{['Galat sawal sudhar','Hindi anuvaad sudhar','Naya sawal','Notes'].map(t=><option key={t}>{t}</option>)}</select>
      <input required className={inp} placeholder="Sawal / notes ka chhota naam" value={title} onChange={e=>setTitle(e.target.value)} />
      <textarea required rows={5} className={inp} placeholder="Poori jaankari likho: sawal, sahi jawab, samjhaya hua hal, exam/shift agar pata ho" value={details} onChange={e=>setDetails(e.target.value)} />
      <input className={inp} placeholder="Naam / email (point ke liye, vaikalpik)" value={contact} onChange={e=>setContact(e.target.value)} />
      <button disabled={busy} className="px-4 py-2.5 rounded-xl bg-[#F06414] text-white font-black">{busy?'Bhej rahe hain…':'Yogdaan bhejo'}</button>
      {msg && <p className="text-sm text-emerald-300">{msg}</p>}
    </form>
    <Cta nav={nav} lang={lang} path="/contribute" shareText="RailwayPrep par sawal sudharo, point pao aur PRO ke din kamao:" />
  </div>;
}
function OpenBank({lang,nav}) {
  const snippet='<a href="https://railwayprep.com/pyq-explorer">Railway PYQ — RailwayPrep PRO</a>';
  return <div className="space-y-5"><div className={card}>
    <p className="text-slate-200">Teacher, blog aur Telegram channel wale hamare khule PYQ page apne studenton ke saath baant sakte hain. Shart sirf itni hai: <b className="text-white">RailwayPrep PRO ka naam aur link</b> saath rahe, sawal-jawab badle na jayein, aur ye na kaha jaye ki ye official RRB website hai.</p>
    <div className="flex flex-wrap gap-2">
      <button onClick={()=>nav('pyq-explorer')} className="px-4 py-2.5 rounded-xl bg-[#F06414] text-white font-black">PYQ Bank kholo</button>
      <button onClick={()=>nav('contribute')} className="px-4 py-2.5 rounded-xl border border-slate-500 text-white font-bold">Sawal yogdaan do</button>
    </div>
    <label className="text-sm text-slate-300 block">Apni website par lagane ke liye link code<textarea readOnly rows={2} className={inp} value={snippet} onFocus={e=>e.target.select()} /></label>
    <p className="text-xs text-slate-400">Studenton ke bheje notes/sawal review ke baad hi khule bank mein aayenge, yogdaan dene wale ke naam ke saath.</p>
  </div><Cta nav={nav} lang={lang} path="/open-question-bank" shareText="Railway ke khule PYQ, naam aur link ke saath istemal karo:" /></div>;
}
function Hub({lang,nav}) {
  return <div className="space-y-5">
    <div className="grid sm:grid-cols-2 gap-3">{TOOLS.map(([route,en,hi,desc])=>
      <button key={route} onClick={()=>nav(lang==='hi'?`hi/${route}`:route)} className="text-left rounded-2xl border border-slate-700 bg-slate-900/70 p-5 hover:border-orange-500/60">
        <p className="font-black text-white text-lg">{lang==='hi'?hi:en}</p><p className="text-sm text-slate-300 mt-1">{desc}</p>
        <p className="text-orange-300 font-bold text-sm mt-2">Muft kholo →</p></button>)}
    </div>
    <div className={card}><h2 className="font-black text-white">Aur muft tools</h2>
      <div className="flex flex-wrap gap-2">{[['tools/rrb-answer-key-calculator','Answer Key Checker'],['tools/alp-cbat-psycho-test','CBAT Simulator'],['tools/rrb-photo-signature-resizer','Photo Resizer'],['tools/rrb-admit-card-links','Admit Card Links'],['daily-quiz','Daily Quiz']].map(([r,l])=>
      <button key={r} onClick={()=>nav(r)} className="px-3 py-2 rounded-lg border border-slate-600 text-slate-200 text-sm font-bold">{l}</button>)}</div>
    </div>
    <Cta nav={nav} lang={lang} path="/tools/free-railway-tools" shareText="Railway exam ke muft tools — umr, tankhwah, number, zone, typing, sab bina login:" />
  </div>;
}
const TITLES={
 'tools/free-railway-tools':['Free Railway Tools','मुफ़्त रेलवे टूल्स'],'tools/railway-eligibility-checker':['Railway Eligibility Checker','रेलवे योग्यता जाँच'],
 'tools/railway-salary-calculator':['Railway Salary Calculator','रेलवे सैलरी कैलकुलेटर'],'tools/railway-marks-normalisation-calculator':['Marks & Normalisation Calculator','मार्क्स और नॉर्मलाइज़ेशन कैलकुलेटर'],
 'tools/rrb-zone-finder':['RRB Zone Finder','RRB ज़ोन खोजो'],'tools/railway-typing-test':['Railway Typing Test + CBAT','रेलवे टाइपिंग टेस्ट + CBAT'],
 'contribute':['Sawal Sudharo, Point Pao','सवाल सुधारो, पॉइंट पाओ'],'open-question-bank':['Open Question Bank','खुला सवाल बैंक']};
export default function FreeToolsContributionView({routeKey,onNavigateTab}) {
  const lang=String(routeKey).startsWith('hi/')?'hi':'en';
  const key=String(routeKey).replace(/^hi\//,'');
  const nav=(r)=>{ onNavigateTab && onNavigateTab(r,''); window.scrollTo({top:0,behavior:'smooth'}); };
  const title=(TITLES[key]||TITLES['tools/free-railway-tools'])[lang==='hi'?1:0];
  return <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
    <header className="space-y-2">
      <p className="text-xs font-black tracking-wider text-orange-300">RAILWAYPREP PRO • MUFT TOOL • BINA LOGIN</p>
      <h1 className="text-3xl sm:text-4xl font-black text-white">{title}</h1>
      <p className="text-slate-300 text-sm">Last updated: {UPDATED} • Hindi + English • <button className="underline text-orange-300 font-bold" onClick={()=>nav(lang==='hi'?key:`hi/${key}`)}>{lang==='hi'?'English mein dekho':'हिंदी में देखो'}</button></p>
    </header>
    {key==='tools/free-railway-tools' && <Hub lang={lang} nav={nav} />}
    {key==='tools/railway-eligibility-checker' && <Eligibility lang={lang} nav={nav} />}
    {key==='tools/railway-salary-calculator' && <Salary lang={lang} nav={nav} />}
    {key==='tools/railway-marks-normalisation-calculator' && <Marks lang={lang} nav={nav} />}
    {key==='tools/rrb-zone-finder' && <Zone lang={lang} nav={nav} />}
    {key==='tools/railway-typing-test' && <Typing lang={lang} nav={nav} />}
    {key==='contribute' && <Contribute lang={lang} nav={nav} />}
    {key==='open-question-bank' && <OpenBank lang={lang} nav={nav} />}
  </main>;
}
