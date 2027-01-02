import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import {point,times} from "../research/moscow110-plan.mjs";
import report from "../site/calendar/review/moscow135.json" with {type:"json"};
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
test("Moscow 2022 fills 119 dates without changing the spring formula or any previous prediction",()=>{
 const values=Array.from({length:365},(_,i)=>{
  const date=new Date(Date.UTC(2022,0,i+1)).toISOString().slice(0,10);
  return [date,times(calc({...point,date})),times(trial({date,mode:"retain-close"}))];
 });
 assert.equal(hash(values),report.digest);
 assert.equal(hash(values.map(r=>r[2])),report.first);
 assert.deepEqual(report.differences,[]);
 assert.equal(report.overlap,246);
 assert.equal(report.extra.days,119);
 assert.equal(report.extra.safe.reduce((s,h)=>s+h[1],0),693);
 assert.equal(report.extra.improved.reduce((a,b)=>a+b),406);
 assert.ok(report.total.worse.every(n=>n===0));
 assert.ok(report.total.safe.every(h=>h[2]===365));
 assert.equal(report.months.reduce((s,r)=>s+r.days,0),365);
});
