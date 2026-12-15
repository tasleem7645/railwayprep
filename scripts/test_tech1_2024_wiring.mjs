import { TECH1_TESTS } from '../src/data/tech1TestsData.js';
import { TECH3_TESTS } from '../src/data/tech3TestsData.js';
import { classifyCatalogTest, resolveSectionKey, mapTrackKeyToNestedState, normalizeSelection } from '../src/utils/testSeriesHierarchy.js';
import { isGuestDemoTest, isLoginFreeTest } from '../src/utils/testAccess.js';
import fs from 'fs';
let fail=0; const ok=(c,m)=>{ if(!c){console.log('FAIL',m); fail++;} };
ok(TECH1_TESTS.length===49,'49 tests '+TECH1_TESTS.length);
const ids=new Set(TECH1_TESTS.map(t=>t.id)); ok(ids.size===49,'unique ids');
const byCat={}; TECH1_TESTS.forEach(t=>byCat[t.category]=(byCat[t.category]||0)+1);
ok(byCat['full-mock']===4&&byCat.sectional===20&&byCat['chapter-wise']===25,JSON.stringify(byCat));
for(const t of TECH1_TESTS){
  const m=classifyCatalogTest(t);
  ok(m.examKey==='tech3'&&m.cbtKey==='gr1-cbt'&&m.yearKey==='2024','classify '+t.id+' '+JSON.stringify(m));
  const f='src/data/'+t.questionSource.file.replace('./','');
  ok(fs.existsSync(f),'file '+f);
  let qs=JSON.parse(fs.readFileSync(f,'utf8'));
  if(t.questionSource.sectionFilter) qs=qs.filter(q=>q.section===t.questionSource.sectionFilter);
  ok(qs.length===t.totalQuestions,'count '+t.id+' '+qs.length+' vs '+t.totalQuestions);
  for(const q of qs){
    ok(q.correctIndex===q.correctIndexHi,'correct align '+t.id+' q'+q.id);
    ok(q.options.en.length===4&&q.options.hi.length===4&&q.options.en.every(Boolean)&&q.options.hi.every(Boolean),'options '+t.id+' q'+q.id);
    ok(q.question.en&&q.question.hi&&q.solution.en&&q.solution.hi,'content '+t.id+' q'+q.id);
  }
}
const guest=TECH1_TESTS.filter(isGuestDemoTest).map(t=>t.id);
const login=TECH1_TESTS.filter(isLoginFreeTest).map(t=>t.id);
ok(guest.length===6&&guest.every(id=>id.includes('shift1')||id.includes('-s1-')),'guest '+guest);
ok(login.length===6,'login '+login);
ok(TECH1_TESTS.filter(t=>t.accessTier==='pass').length===37,'pass 37');
// Grade III intact + leak fixed
const g3guest=TECH3_TESTS.filter(isGuestDemoTest);
ok(g3guest.every(t=>t.tech3ShiftNo===1),'tech3 guest only shift1: '+g3guest.length);
ok(TECH3_TESTS.every(t=>classifyCatalogTest(t).cbtKey==='gr3-cbt'),'tech3 classify');
const secs=new Set(TECH1_TESTS.filter(t=>t.category==='sectional').map(resolveSectionKey));
ok(['ga','reasoning','computers','maths','bse'].every(s=>secs.has(s)),'section keys '+[...secs]);
ok(mapTrackKeyToNestedState('tech1').cbtKey==='gr1-cbt','alias map');
ok(normalizeSelection({examKey:'tech1'}).cbtKey==='gr1-cbt','alias normalize');
ok(normalizeSelection({examKey:'tech3',cbtKey:'gr1-cbt',yearKey:'2024',modeKey:'chapter'}).modeKey==='chapter','canonical');
console.log(fail?`${fail} FAILURES`:'ALL TECH1 WIRING CHECKS PASS (49 tests, guest6/login6/pass37, tech3 guest='+g3guest.length+')');
process.exit(fail?1:0);
