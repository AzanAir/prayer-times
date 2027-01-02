import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import report from "../site/calendar/review/iran132.json" with {type:"json"};
import {predicted} from "../research/iran132.mjs";

test("Iran solar control covers both shadow factors and all catalog dates with and without DST",()=>{
 assert.equal(report.rows.length,84);
 assert.equal(report.totals.length,2);
 for(const {year,days,hits} of report.totals){
  assert.equal(days,15372);
  const rows=report.rows.filter(r=>r.year===year);
  assert.equal(new Set(rows.map(r=>r.id)).size,42);
  for(const r of rows){
   assert.deepEqual(r.offsets,year===2020?{210:182,270:184}:{210:366});
   const series=Array.from({length:366},(_,i)=>predicted(r.id,new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10)));
   assert.equal(createHash("sha256").update(JSON.stringify(series)).digest("hex"),r.digest);
  }
  for(const [j,h] of hits.entries()){
   assert.deepEqual(h.slice(1),[days,days,days]);
   assert.deepEqual(h,h.map((_,t)=>rows.reduce((s,r)=>s+r.hits[j][t],0)));
  }
 }
});
