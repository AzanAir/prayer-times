import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateAmmanTimetableTrial as trial} from "../dist/index.js";
import report from "../site/calendar/review/amman75.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const {dates,station,rows,misses,external}=report;
test("Amman ministry union counts distinct dates per event and keeps other sources separate",()=>{
 const keys=rows[2].events.map(s=>s.key);
 const values=e=>keys.map(k=>parseInt(e[k].time)*60+Number(e[k].time.slice(-2))+e[k].dayOffset*1440);
 const forecasts=dates.map(date=>({date,base:values(calculatePrayerEvents({...station,date})),trial:values(trial({date}))}));
 assert.equal(createHash("sha256").update(JSON.stringify(forecasts)).digest("hex"),report.digest);
 assert.equal(new Set(dates).size,252);
 assert.equal(report.ambiguous.length,3);
 assert.ok(report.ambiguous.every(d=>!dates.includes(d)));
 for(const [i,s] of rows[2].events.entries()){
  const byYear=rows.slice(0,2).map(y=>y.events[i]);
  assert.equal(s.n,byYear[0].n+byYear[1].n);
  assert.equal(s.n,i===1?252:201);
  for(const key of ["base","trial","lost"])assert.deepEqual(s[key],byYear[0][key].map((n,t)=>n+byYear[1][key][t]));
  assert.equal(s.n-s.trial[3],misses.filter(r=>r.key===s.key).length);
  assert.deepEqual(s.lost,[0,0,0,0]);
 }
 assert.deepEqual(rows[2].events.map(s=>s.trial[3]),[200,245,200,200,191,201]);
 assert.deepEqual(rows[2].events.map(s=>s.worse),[0,0,0,0,10,0]);
 assert.deepEqual(external.map(s=>s.n),[21,21,21,21,19,17]);
 assert.ok(external.every(s=>s.trial[1]===s.n));
 assert.equal(external[1].same,8);
});
test("manual Hanafi choice on the two-point schedule uses Sweileh without changing five other clocks",()=>{
 for(let i=0;i<730;i++){
  const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
  const a=trial({date}),b=trial({date,madhab:"hanafi"});
  const west=calculatePrayerEvents({...station,date,madhab:"hanafi",latitude:32.025,longitude:35.8381});
  assert.deepEqual(b.asr,west.asr);
  assert.ok(b.asr.utcMinute>a.asr.utcMinute);
  assert.deepEqual({...b,asr:a.asr},a);
 }
 assert.throws(()=>trial({date:"2026-01-03",madhab:"other"}),RangeError);
});
test("Amman comparison in both languages preserves city and Asr choice",()=>{
 for(const lang of [false,true]){
  const {get}=calculator("?ammanTrial=1&date=2026-01-03",lang);
  const city=get("city").value;
  const draw=()=>get("settings").oninput({target:{id:"method",tagName:"SELECT"}});
  assert.equal(get("method").value,"amman-local");
  for(const madhab of ["standard","hanafi"]){
   get("rule").value=madhab;draw();
   assert.equal(get("answer").hidden,false);
   assert.equal(get("city").disabled,true);
   assert.match(get("caption").textContent,/Amman.*Asia\/Amman/);
   assert.match(get("source").textContent,/calculateAmmanTimetableTrial/);
   assert.doesNotMatch(get("source").textContent,/latitude|longitude|timezone/);
   assert.deepEqual([...get("times").innerHTML.matchAll(/<b>(\d\d:\d\d)<\/b>/g)].map(m=>m[1]),
      Object.values(trial({date:"2026-01-03",madhab})).map(e=>e.time));
  }
  get("method").value="jordan";draw();
  assert.equal(get("city").disabled,false);
  assert.equal(get("city").value,city);
  assert.equal(get("rule").value,"hanafi");
  assert.match(get("source").textContent,/explainPrayerEvents/);
 }
});
test("Al-Ghad comparisons cover exactly the ministry Maghrib misses without replacing them",()=>{
 assert.deepEqual(report.paper.map(r=>r.date),misses.filter(r=>r.key==="maghrib").map(r=>r.date).sort());
 for(const r of report.paper){
  assert.match(r.sha256,/^[a-f0-9]{64}$/);
  assert.ok(r.trial.length===6&&r.trial.every(n=>Math.abs(n)<=1));
  assert.ok([-10,-9].includes(r.ministry[4]));
  assert.equal(r.trial[4]-r.ministry[4],misses.find(m=>m.date===r.date&&m.key==="maghrib").trial);
 }
});
test("Amman audit covers each disputed clock once and keeps ministry scores unchanged",()=>{
 const {audit}=report;
 assert.equal(audit.length,20);
 assert.equal(new Set(audit.map(a=>a.date)).size,19);
 assert.equal(audit.filter(a=>Math.abs(a.trial)<=1).length,18);
 assert.equal(audit.filter(a=>Math.abs(a.trial)<=3).length,19);
 for(const [i,r] of audit.entries()){
  assert.deepEqual([r.date,r.key,r.trial-r.ministry],[misses[i].date,misses[i].key,misses[i].trial]);
  assert.ok(r.url.endsWith("/"+r.date+".pdf#page=1"));
  assert.match(r.sha256,/^[a-f0-9]{64}$/);
 }
});
