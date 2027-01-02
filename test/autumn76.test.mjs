import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import m from "../site/calendar/review/moscow76.json" with {type:"json"};
import us from "../site/calendar/review/isna76.json" with {type:"json"};
const hash=a=>createHash("sha256").update(JSON.stringify(a)).digest("hex");
test("Moscow autumn checks preserve all point matches on four DUM RF posters",()=>{
 assert.deepEqual(m.rows.map(r=>r.month),["2023-10","2023-11","2024-10","2024-11"]);
 for(const r of m.rows){
  assert.equal(r.days,r.month.endsWith("10")?31:30);
  const checks=[];
  for(let i=1;i<=r.days;i++){
   const date=r.month+"-"+String(i).padStart(2,"0");
   const e=trial({date});
   checks.push(m.keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180));
   assert.deepEqual(e,trial({date,mode:"retain-close"}));
   const b=calc({method:"russia",timezone:"Europe/Moscow",latitude:55.741469,longitude:37.615561,date,madhab:"hanafi"});
   assert.deepEqual(e.isha,b.isha);
   assert.deepEqual(trial({date,madhab:"hanafi"}),{...e,asr:b.asr});
   assert.equal(e.fajr.utcMinute-e.imsak.utcMinute,10);
  }
  assert.equal(hash(checks),r.engine);
  assert.ok(r.scores.september.every(s=>s.worse===0&&s.hits[1]===r.days));
 }
 assert.deepEqual(m.keys.map((_,k)=>m.rows.reduce((s,r)=>s+r.scores.september[k].hits[0],0)),[88,85,32,112,54,72]);
 assert.equal(m.rows.reduce((n,r)=>n+r.scores.january[5].worse,0),1);
 for(const date of ["2027-10-01","2019-12-31"])assert.throws(()=>trial({date}),RangeError);
});
test("Cleveland 2027 uses ordinary ISNA through both clock changes",()=>{
 const engine=Array.from({length:365},(_,i)=>{
  const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
  const e=calc({method:"isna",timezone:"America/New_York",latitude:41.4676,longitude:-81.5876,date});
  return us.keys.map(k=>e[k].utcMinute-Date.parse(date)/60000);
 });
 assert.equal(hash(engine),us.digest);
 assert.deepEqual(us.keys.map(k=>us.result[k].hits[0]),[357,365,0,130,365,347]);
 assert.ok(us.keys.every(k=>us.result[k].hits[1]===365));
 assert.equal(us.result.king.loss,44);
 assert.equal(us.result.king.hits[3],365);
 assert.ok(us.spread<0.16);
});
