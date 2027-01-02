import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
import old from "../site/calendar/review/amman75.json" with {type:"json"};
import report from "../site/calendar/review/amman113.json" with {type:"json"};
test("Amman winter replay preserves existing sunrise and full-day denominators",()=>{
 const keys=report.fresh.map(e=>e.key),dates=new Set(old.dates),forecast=[];
 assert.equal(report.repeats,52);
 assert.equal(report.dates.length,39);
 assert.equal(report.ambiguous.length,4);
 for(const {date,added} of report.dates){
  assert.ok(!report.ambiguous.includes(date));
  assert.deepEqual(added,keys.filter(k=>k!=="sunrise"||!dates.has(date)));
  dates.add(date);
  const a=calculatePrayerEvents({...old.station,date}),b=calculateAmmanTimetableTrial({date});
  assert.deepEqual(calculateAmmanTimetableTrial({date,mode:"sunrise-only"}),{...a,sunrise:b.sunrise});
  forecast.push([date,...[a,b].flatMap(e=>keys.map(k=>e[k].utcMinute))]);
 }
 assert.equal(createHash("sha256").update(JSON.stringify(forecast)).digest("hex"),report.digest);
 assert.equal(dates.size,263);
 assert.deepEqual(report.fresh.map(s=>s.n),[39,11,39,39,39,39]);
 assert.deepEqual(report.combined.map(s=>s.trial[3]),[239,256,239,238,230,240]);
 for(const [j,s] of report.combined.entries()){
  const a=old.rows.find(r=>r.year==="all").events[j],b=report.fresh[j];
  assert.equal(s.n,a.n+b.n);
  for(const key of ["base","trial","lost"])assert.deepEqual(s[key],a[key].map((v,i)=>v+b[key][i]));
 }
});
test("12 January remains an Asr miss regardless of the newspaper",()=>{
 assert.deepEqual(report.misses,[{date:"2025-01-12",key:"asr",base:9,trial:9}]);
 const checks=[...old.audit,report.audit];
 assert.equal(new Set(checks.map(s=>s.date)).size,20);
 assert.deepEqual([1,3].map(t=>checks.filter(s=>Math.abs(s.trial)<=t).length),[19,20]);
 assert.deepEqual(report.audit.delta,[0,0,0,0,0,0]);
 assert.equal(calculateAmmanTimetableTrial({date:report.audit.date}).asr.time,"15:33");
});
