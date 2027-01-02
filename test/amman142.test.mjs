import test from "node:test";
import assert from "node:assert/strict";
import {estimate} from "../research/amman142.mjs";
import report from "../site/calendar/review/amman142.json" with {type:"json"};
import expanded from "../site/calendar/review/amman141.json" with {type:"json"};
test("Amman audit excludes the target even when it is a strong outlier",()=>{
 const data=new Map(Array.from({length:15},(_,i)=>[i,100+2*i]));
 data.set(7,999);
 assert.deepEqual(estimate(data,7),{value:114,n:14,edge:false});
 assert.deepEqual(estimate(data,0),{value:100,n:14,edge:true});
 assert.equal(estimate(data,7,3),null);
});
test("All window sizes flag the same disputed observations without rewriting ministry hits",()=>{
 assert.deepEqual(report.windows.map(w=>[w.radius,w.checked,w.flagged,w.shared,w.missesChecked,w.extra.length]),[
  [7,1504,23,21,21,2],[10,1534,21,21,21,0],[14,1544,21,21,21,0],[21,1544,22,21,21,1]]);
 for(const [i,s] of report.scores.entries()){
  const source=expanded.combined[i];
  assert.equal(s.key,source.key);
  assert.equal(s.checked,source.n);
  assert.equal(s.shared,source.n-source.trial[3]);
  assert.equal(s.shared,report.rows.filter(r=>r.key===s.key).length);
 }
 assert.equal(new Set(report.rows.map(r=>r.date)).size,20);
 assert.deepEqual(report.rows.filter(r=>r.edge).map(r=>r.date),["2026-01-01"]);
 assert.deepEqual(report.rows.filter(r=>Math.abs(r.paper)>3).map(r=>r.date),["2025-03-03"]);
 assert.ok(report.rows.every(r=>Math.abs(r.index)>3&&Math.abs(r.trial)<=1.4));
});
