import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
import report from "../site/calendar/review/southall71.json" with {type:"json"};
test("London hybrid preserves Asr in both individual months but still fails the annual comparison",()=>{
 const {point,officePoint,keys,rows}=report;
 for(const {name,days,digest} of rows){
  const records=Array.from({length:days},(_,i)=>{
   const date=new Date(Date.UTC(...(name==="march"?[2025,2,i+1]:[2026,name==="december"?11:0,i+1]))).toISOString().slice(0,10);
   const vals=e=>keys.map(k=>e[k].utcMinute-Date.parse(date)/60000);
   const base=vals(calculatePrayerEvents({...(name==="office"?officePoint:point),date,method:"mwl"}));
   const london=vals(calculateLondonTimetableTrial({date}));
   return {date,base,london,keepAsr:london.map((v,k)=>k===3?base[k]:v),close:london.map((v,k)=>Math.abs(v-base[k])<=1?base[k]:v)};
  });
  assert.equal(createHash("sha256").update(JSON.stringify(records)).digest("hex"),digest);
 }
 assert.deepEqual(rows.map(r=>r.scores.london[3].lost[0]),[5,20,111,7]);
 for(const r of rows.slice(0,2))assert.ok(r.scores.keepAsr.every(e=>e.hits[1]===31&&!e.worse));
 const year=rows.find(r=>r.name==="year");
 assert.deepEqual(year.scores.keepAsr.map(e=>e.hits[3]),[354,352,359,358,352,352]);
 for(const k of ["keepAsr","close"])assert.equal(year.scores[k].reduce((n,r)=>n+r.lost[0],0),2);
});
test("The other London publications agree on every Southall outlier without replacing the original",()=>{
 const misses=report.exceptions.filter(r=>Math.abs(r.delta)>3);
 assert.equal(misses.length,63);
 assert.equal(new Set(misses.map(r=>r.date)).size,13);
 assert.ok(misses.every(r=>Math.abs(r.officeDelta)<=1&&Math.abs(r.elmDelta)<=1));
 assert.deepEqual(report.exceptions.filter(r=>!r.before).map(r=>[r.date,r.key,r.delta]),[
  ["2026-06-03","maghrib",2],["2026-09-19","fajr",21]]);
 const year=report.rows.find(r=>r.name==="year");
 assert.equal(misses.length,year.scores.keepAsr.reduce((n,r)=>n+year.days-r.hits[3],0));
});
import audit from "../site/calendar/review/southall72.json" with {type:"json"};
test("the repeated rows explain the grouping of all 63 misses without excluding dates",()=>{
 const {repeats}=audit;
 assert.deepEqual(repeats.flatMap(r=>r.misses.map(k=>[r.date,k])),report.exceptions.filter(r=>Math.abs(r.delta)>3).map(r=>[r.date,r.key]));
 const may=repeats.filter(r=>!r.matches.length);
 assert.equal(may.length,5);
 for(const r of may){
  assert.ok(r.date.startsWith("2026-05-"));
  assert.equal(r.misses.length,4);
  assert.deepEqual(r.repeated,may.filter(d=>d!==r).map(d=>d.date));
 }
 assert.deepEqual(repeats.slice(5).flatMap(r=>r.matches),["2026-09-07","2026-10-03",...Array(6).fill("2026-10-07")]);
 assert.equal(repeats.flatMap(r=>r.early).length,9);
 assert.equal(repeats.filter(r=>r.early.length).length,6);
});
