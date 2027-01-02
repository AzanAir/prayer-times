import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
import old from "../site/calendar/review/amman75.json" with {type:"json"};
import winter from "../site/calendar/review/amman113.json" with {type:"json"};
import report from "../site/calendar/review/amman141.json" with {type:"json"};
test("Amman March extension fills missing clocks without counting prior sunrises twice",()=>{
 const keys=report.fresh.map(e=>e.key),dates=new Set([...old.dates,...winter.dates.map(r=>r.date)]),forecast=[];
 assert.equal(report.repeats,9);
 assert.equal(report.dates.length,14);
 for(const {date,added} of report.dates){
  assert.deepEqual(added,keys.filter(k=>k!=="sunrise"||!dates.has(date)));
  dates.add(date);
  const a=calculatePrayerEvents({...old.station,date}),b=calculateAmmanTimetableTrial({date});
  assert.deepEqual(calculateAmmanTimetableTrial({date,mode:"sunrise-only"}),{...a,sunrise:b.sunrise});
  forecast.push([date,...[a,b].flatMap(e=>keys.map(k=>e[k].utcMinute))]);
 }
 assert.equal(createHash("sha256").update(JSON.stringify(forecast)).digest("hex"),report.digest);
 assert.equal(dates.size,274);
 assert.ok(!dates.has("2026-03-20"));
 assert.deepEqual(report.fresh.map(s=>s.n),[14,11,14,14,14,14]);
 assert.deepEqual(report.fresh.map(s=>s.worse),[0,0,0,0,1,0]);
 assert.deepEqual(report.combined.map(s=>s.trial[3]),[253,267,253,252,244,254]);
 for(const [j,s] of report.combined.entries()){
  const a=winter.combined[j],b=report.fresh[j];
  assert.equal(s.n,a.n+b.n);
  assert.equal(b.trial[1],b.n);
  for(const key of ["base","trial","lost"])assert.deepEqual(s[key],a[key].map((n,t)=>n+b[key][t]));
 }
});
