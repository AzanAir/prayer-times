import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,calculateAmmanTimetableTrial as trial} from "../dist/index.js";
import report from "../site/calendar/review/amman92.json" with {type:"json"};
import ministry from "../site/calendar/review/amman75.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const mode="sunrise-only";
test("Iftaa 47 complete panels, no double credit for repeated events",()=>{
 const {dates,urls,added,repeats,all,fresh,shared}=report;
 assert.equal(new Set(dates).size,47);
 assert.equal(added.filter(([,i])=>!i).length,22);
 assert.equal(added.reduce((n,[,i])=>n+6-i,0),138);
 assert.equal(repeats,72);
 assert.deepEqual(shared,dates.filter(d=>ministry.dates.includes(d)));
 assert.equal(shared.length,24);
 assert.deepEqual(fresh.map(s=>s.n),[22,22,22,22,24,26]);
 assert.deepEqual(all.map(s=>s.lost[0]),[0,0,0,0,0,3]);
 assert.ok(all.every(s=>s.n===47&&s.trial[1]===47));
 assert.equal(all[1].base[3],0);
 const values=e=>all.map(({key:k})=>parseInt(e[k].time)*60+Number(e[k].time.slice(-2))+e[k].dayOffset*1440);
 const forecasts=dates.map(date=>{
  assert.match(urls[date],/^https:\/\/(www\.)?aliftaa\.jo\//);
  return {date,base:values(calc({...ministry.station,date})),trial:values(trial({date}))};
 });
 assert.equal(createHash("sha256").update(JSON.stringify(forecasts)).digest("hex"),report.digest);
});
test("Amman city sunrise trial preserves the other clocks for both Asr methods on 730 dates",()=>{
 for(let t=Date.UTC(2025,0,1);t<Date.UTC(2027,0,1);t+=86400000){
  const date=new Date(t).toISOString().slice(0,10);
  const two=trial({date});
  for(const madhab of ["standard","hanafi"]){
   const city=calc({...ministry.station,date,madhab});
   assert.deepEqual(trial({date,madhab,mode}),{...city,sunrise:two.sunrise});
  }
 }
 for(const date of ["2024-12-31","2026-02-29","2028-01-01"])assert.throws(()=>trial({date,mode}),RangeError);
 assert.throws(()=>trial({date:"2026-01-01",mode:"unknown"}),RangeError);
 assert.equal(calc({...ministry.station,date:"2027-01-01"}).sunrise.utcMinute-trial({date:"2026-12-31",mode}).sunrise.utcMinute-1440,7);
});
test("Amman opt-in city comparison and generated sample agree",()=>{
 for(const lang of [true,false]){
  const date="2026-09-10";
  const {get}=calculator("?ammanTrial=sunrise-only&date="+date,lang);
  assert.equal(get("method").value,"amman-rise");
  assert.equal(get("answer").hidden,false);
  assert.match(get("caption").textContent,/D4TZU/);
  assert.match(get("source").textContent,/sunrise-only/);
  for(const e of Object.values(trial({date,mode})))assert.ok(get("times").innerHTML.includes(e.time));
  const other=calculator("?ammanTrial=sunrise-only&date=2028-01-01",lang);
  assert.equal(other.get("answer").hidden,true);
  assert.match(other.get("error").textContent,/2027/);
 }
});
