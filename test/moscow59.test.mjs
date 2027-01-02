import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateMoscowTimetableTrial as trial} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import report from "../site/calendar/review/moscow59.json" with {type:"json"};
import history from "../site/calendar/review/years47.json" with {type:"json"};
import profile from "../site/calendar/review/profile-checks48.json" with {type:"json"};
const point={latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"};
const mode="retain-close";
test("Moscow paired replay preserves close times on 790 historical dates",()=>{
 const scores=report.rows.flatMap(r=>r.scores);
 assert.equal(report.rows.reduce((n,r)=>n+r.days,0),790);
 assert.equal(scores.reduce((n,r)=>n+r.improved,0),3186);
 assert.equal(scores.reduce((n,r)=>n+r.selected[1],0),4717);
 for(const {first,days,digest,scores} of report.rows){
  const before=history.rows.find(r=>r.id==="moscow"+first.slice(0,4));
  assert.equal(days,before.days);
  assert.deepEqual(scores.map(r=>r.key),history.keys);
  for(const [j,r] of scores.entries()){
   assert.equal(r.worse,0);
   assert.deepEqual(r.lost,[0,0,0,0]);
   assert.equal(r.selected[3],days);
   assert.equal(r.point[3],before.scores[j].before);
   assert.equal(r.trial[1],before.scores[j].oneAfter);
   if(first.startsWith("2021"))assert.deepEqual(r.selected,profile.russia[j].profile);
  }
  const hash=createHash("sha256");
  for(let i=0;i<days;i++){
   const date=new Date(Date.parse(first)+86400000*i).toISOString().slice(0,10);
   const a=calculatePrayerEvents({...point,date}),b=trial({date}),c=trial({date,mode});
   assert.equal(c.fajr.utcMinute-c.imsak.utcMinute,10);
   for(const k of Object.keys(a))
    assert.deepEqual(c[k],Math.abs(a[k].utcMinute-b[k].utcMinute)<=1?a[k]:b[k]);
   hash.update(JSON.stringify([date,history.keys.map(k=>c[k].utcMinute)]));
  }
  assert.equal(hash.digest("hex"),digest);
 }
 assert.deepEqual(report.spring.map(r=>r.selected),[[13,32,32,32],[10,26,32,32]]);
});
test("Moscow respects manual Asr and rejects dates outside the reviewed spring and winter ranges",()=>{
 for(const date of ["2020-04-24","2021-05-01","2025-01-15","2026-07-12"]){
  const hanafi=calculatePrayerEvents({...point,date,madhab:"hanafi"});
  const standard=trial({date,mode});
  assert.deepEqual(trial({date,mode,madhab:"hanafi"}),{...standard,asr:hanafi.asr});
 }
 for(const date of ["2019-12-31","2027-02-01"])
  assert.throws(()=>trial({date,mode}),RangeError);
 for(const input of [{madhab:"other"},{mode:"automatic"},{mode:null}])
  assert.throws(()=>trial({date:"2026-11-01",...input}),RangeError);
});
test("Moscow trial calculator requires the original point and dates in both languages",()=>{
 for(const lang of [true,false]){
  const {get}=calculator("?moscowTrial=1&date=2021-05-01",lang);
  assert.equal(get("answer").hidden,false);
  assert.equal(get("city").value,"Moscow · 629V5");
  assert.ok(get("source").textContent.includes("retain-close"));
  assert.equal(get("traceLabel").label.hidden,true);
  get("rule").value="hanafi";
  const change=id=>get("settings").oninput({target:{id,tagName:"SELECT"}});
  change("rule");
  assert.ok(get("source").textContent.includes("hanafi"));
  assert.ok(get("times").innerHTML.includes(trial({mode,date:"2021-05-01",madhab:"hanafi"}).asr.time));
  get("lat").value="55";
  change("lat");
  assert.equal(get("answer").hidden,true);
  assert.ok(get("error").textContent.includes("629V5"));
  assert.equal(calculator("?moscowTrial=1&date=2027-02-01",lang).get("answer").hidden,true);
 }
});
