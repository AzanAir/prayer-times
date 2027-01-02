import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateMoscowTimetableTrial} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import report from "../site/calendar/review/moscow61.json" with {type:"json"};
import control from "../site/calendar/review/moscow90.json" with {type:"json"};
test("Moscow June and July 2022 preserve every exact point match",()=>{
 const {scores}=control.summer;
 assert.deepEqual(scores.map(r=>r.base[3]),[10,0,0,61,0,2]);
 assert.deepEqual(scores.map(r=>r.selected[1]),[58,59,55,61,59,59]);
 assert.ok(scores.every(s=>s.selected[2]===61 && s.selected[3]===61 && !s.worse && s.lost.every(n=>n===0)));
 for(const date of ["2022-05-31","2022-06-01","2022-07-31"]){
  const {get}=calculator("?moscowTrial=1&date="+date,false);
  assert.equal(get("answer").hidden,false);
  assert.ok(get("times").innerHTML.includes(calculateMoscowTimetableTrial({date,mode}).fajr.time));
 }
});
const point={latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"};
const mode="retain-close";
test("Moscow 2022–24 summer calculations reproduce frozen forecasts on every day",()=>{
 for(const r of [control.summer,...report.summers]){
  const forecasts=[];
  for(let i=0;i<61;i++){
   const start=Date.UTC(r.year,5,i+1);
   const date=new Date(start).toISOString().slice(0,10);
   const base=calculatePrayerEvents({...point,date});
   const trial=calculateMoscowTimetableTrial({date});
   const selected=calculateMoscowTimetableTrial({date,mode});
   const hanafi=calculateMoscowTimetableTrial({date,mode,madhab:"hanafi"});
   assert.deepEqual(hanafi,{...selected,asr:calculatePrayerEvents({...point,date,madhab:"hanafi"}).asr});
   assert.equal(selected.fajr.utcMinute-selected.imsak.utcMinute,10);
   const minutes=events=>r.scores.map(({key})=>{
    assert.equal(events[key].dayOffset,0);
    return events[key].utcMinute-start/60000+180;
   });
   forecasts.push({date,base:minutes(base),trial:minutes(trial),selected:minutes(selected)});
  }
  assert.equal(createHash("sha256").update(JSON.stringify(forecasts)).digest("hex"),r.forecastDigest);
 }
});
test("Moscow does not extend summer rules beyond reviewed months",()=>{
 for(const year of [2023,2024]){
  for(const md of ["02-30","04-31","05-32","06-31","09-31","11-31","12-32"])
   assert.throws(()=>calculateMoscowTimetableTrial({date:year+"-"+md,mode}),RangeError);
  for(const md of ["02-01","03-10","05-01","05-31","06-01","07-27","07-28","07-31","08-01","08-31","09-01","09-30","10-01","10-31","11-01","11-30","12-01","12-31"]){
   const date=year+"-"+md;
   const {get}=calculator("?moscowTrial=1&date="+date,year===2024);
   assert.equal(get("answer").hidden,false);
   assert.ok(get("times").innerHTML.includes(calculateMoscowTimetableTrial({date,mode}).fajr.time));
  }
 }
});

import motion from "../site/calendar/review/moscow-motion61.json" with {type:"json"};
test("The JPL control accounts for each two-minute discrepancy and the moving Sun tradeoff",()=>{
 const rows=motion.flatMap(r=>r.rows);
 assert.equal(rows.reduce((n,r)=>n+r.sameMinute,0),725);
 assert.equal(Math.max(...rows.map(r=>r.maxSeconds)),30.6);
 for(const [model,values] of [["selected",[151,700,732,0]],["fixed",[153,697,732,0]],["moving",[110,723,732,47]]])
  assert.deepEqual(["exact","one","three","lost"].map(k=>rows.reduce((n,r)=>n+r[model][k],0)),values);
 for(const {year,rows,misses} of motion){
  const summer=report.summers.find(r=>r.year===year);
  assert.equal(new Set(misses.map(r=>r.date+r.key)).size,misses.length);
  assert.ok(misses.every(r=>r.date.startsWith(year+"-")&&Math.abs(r.errors[0])===2));
  for(const [i,r] of rows.entries()){
   assert.equal(r.selected.one,summer.scores[i].selected[1]);
   assert.equal(misses.filter(m=>m.key===r.key).length,61-r.selected.one);
  }
 }
});

test("Leaving the historical trial at Ramadan boundaries would introduce abrupt Fajr changes",()=>{
 for(const [date,next,delta] of [["2020-05-23","2020-05-24",4],["2021-05-12","2021-05-13",-5]]){
  const last=calculateMoscowTimetableTrial({date,mode}).fajr;
  const standard=calculatePrayerEvents({...point,date:next}).fajr;
  assert.equal(standard.utcMinute-last.utcMinute-1440,delta);
  assert.ok(Math.abs(calculateMoscowTimetableTrial({date:next,mode}).fajr.utcMinute-last.utcMinute-1440)<=2);
 }
});
