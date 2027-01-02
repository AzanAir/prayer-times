import test from "node:test";
import assert from "node:assert/strict";
import {plan,digest} from "../research/gafsa103-plan.mjs";
import {calculateTunisiaTimetableTrial} from "../dist/index.js";
import report from "../site/calendar/review/gafsa103.json" with {type:"json"};
test("Gafsa reminder and iftar checks use five calendars only once per point",()=>{
 assert.equal(report.rows.length,10);
 assert.equal(new Set(report.rows.map(r=>r.url)).size,5);
 for(const point of ["inm","catalog"]){
  const rows=report.rows.filter(r=>r.point===point);
  assert.deepEqual(rows.map(r=>r.year),[2022,2023,2024,2025,2026]);
  assert.deepEqual(rows.map(r=>r.events[1].trial[0]),point==="inm"?[30,30,30,29,29]:[29,30,30,29,29]);
  for(const r of rows){
   const series=plan(r.year);
   assert.equal(digest(JSON.stringify(series)),r.hash);
   assert.deepEqual(r.events.map(e=>e.key),["imsak","maghrib"]);
   for(const e of r.events){
    assert.equal(e.trial[1],30);assert.equal(e.sky[1],30);
    assert.ok(e.peakSolar<=1);assert.equal(e.worse,0);
    assert.deepEqual(e.lost,[0,0,0,0]);
   }
   if(point!=="inm")continue;
   if(r.year<2025)assert.throws(()=>calculateTunisiaTimetableTrial({site:"gafsa",date:r.start}),RangeError);
   else for(const {date,inm} of series){
    const t=calculateTunisiaTimetableTrial({site:"gafsa",date});
    assert.deepEqual([t.imsak,t.maghrib].map(e=>e.utcMinute-Date.parse(date)/60000+60),inm.trial);
   }
  }
 }
});
