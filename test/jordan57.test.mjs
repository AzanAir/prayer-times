import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculateAmmanTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/jordan57.json",import.meta.url)));
test("Amman 201 indexed dates retain their original forecasts and avoid duplicated dates",()=>{
 assert.equal(r.digests["march.csv"],"03bba93a041051909a28dc52f520d6c50d3b9c2f9e89161356c0c143dd836943");
 assert.equal(r.digests["adjacent.json"],"d9600b4d562ed951d2819c7b8a3f4382ca4f55a8105e99b494bcd75a57b7816a");
 assert.equal(r.dates.length,201);
 assert.equal(new Set(r.dates).size,201);
 assert.equal(new Set(r.fresh).size,17);
 assert.ok(r.fresh.every(d=>r.dates.includes(d)&&d.startsWith("2025-03-")));
 assert.equal(r.dates.filter(d=>d.startsWith("2025-03-")&&d<"2025-03-31").length,30);
 const min=t=>parseInt(t)*60+Number(t.slice(-2));
 const rows=r.dates.map(date=>[date,[min(calculatePrayerEvents({...r.station,date}).sunrise.time),min(calculateAmmanTimetableTrial({date}).sunrise.time)]]);
 assert.equal(createHash("sha256").update(JSON.stringify(rows)).digest("hex"),r.predictions);
});
test("Amman source substitution and extra March dates never repair either 2025 gap",()=>{
 assert.deepEqual(r.prior.trial,[117,180,180,180]);
 assert.deepEqual(r.priorWithIftaa.trial,[118,182,182,182]);
 assert.deepEqual(r.additional.trial,[16,17,17,17]);
 for(const [prior,expanded] of [[r.prior,r.all],[r.priorWithIftaa,r.allWithIftaa]]){
  assert.equal(prior.days,184);
  assert.equal(expanded.days,201);
  assert.deepEqual(expanded.trial,prior.trial.map((v,i)=>v+r.additional.trial[i]));
  assert.deepEqual(expanded.outside,prior.outside);
  assert.deepEqual(expanded.lost,[0,0,0,0]);
 }
 assert.deepEqual(r.allWithIftaa.outside,[["2025-02-28",49],["2025-03-03",50]]);
 assert.deepEqual(r.all.outside.slice(2),[["2026-05-15",10],["2026-05-16",9]]);
 assert.deepEqual(r.differences,[["2025-03-01",0,1],["2025-03-03",1,50]]);
 assert.deepEqual(r.march.trial,[27,29,29,29]);
});
test("Amman regional outliers and the minimum fixed shift remain diagnostics only",()=>{
 assert.deepEqual(r.adjacent.map(p=>p.early),[2,14]);
 r.adjacent.forEach((p,i)=>{
  assert.equal(p.delta.length,15);
  assert.equal(p.early,p.delta.filter(x=>x< -30).length);
  const [date,diff]=r.allWithIftaa.outside[i];
  assert.equal(p.date,date);
  assert.ok(diff-3>3);
  assert.deepEqual(r.guard[i],{date,shift:3-diff,gained:i+1,lost:199,exactLost:134});
 });
});
