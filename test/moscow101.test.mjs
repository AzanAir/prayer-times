import test from "node:test";
import assert from "node:assert/strict";
import {forecast, keys} from "../research/moscow101-plan.mjs";
import {hash} from "../research/forecast90.mjs";
import {calculateMoscowTimetableTrial as trial} from "../dist/index.js";
import report from "../site/calendar/review/moscow101.json" with {type:"json"};
test("Moscow autumn 2022 reproduces both frozen predictions and preserves point matches",()=>{
 assert.deepEqual(report.months.map(r=>r.control.selected[3]),[21,0,0,0,0]);
 assert.deepEqual(report.months.map(r=>r.stage),["selection","selection","validation","validation","validation"]);
 for(const [i,r] of report.months.entries()){
  const rows=forecast(i+8,16);
  assert.equal(hash(JSON.stringify(rows)),r.forecastDigest);
  assert.equal(hash(JSON.stringify(forecast(i+8))),r.controlDigest);
  for(const row of rows)for(const mode of ["retain-close","reconstruction"]){
   const e=trial({date:row.date,mode});
   assert.deepEqual(keys.map(k=>e[k].utcMinute-Date.parse(row.date)/60000+180),
     mode==="retain-close"?row.selected:row.trial,row.date);
  }
  assert.deepEqual(r.scores.map(s=>s.key),keys);
  for(const s of r.scores){
   assert.equal(s.worse,0);
   assert.deepEqual(s.lost,[0,0,0,0]);
   assert.equal(s.selected[1],rows.length-(i===4&&s.key==="sunrise"?2:0));
   assert.equal(s.selected[2],rows.length);
   assert.equal(s.selected[3],rows.length);
  }
 }
 assert.deepEqual(["2022-12-31","2023-01-01"].map(date=>trial({date,mode:"retain-close"}).fajr.time),["06:54","06:39"]);
});
