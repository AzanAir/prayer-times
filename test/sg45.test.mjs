import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const {rows,infeasible}=JSON.parse(readFileSync(new URL("../site/calendar/review/sg45.json",import.meta.url)));
const sum=(model,field)=>rows.reduce((s,r)=>s+r[model][field],0);
test("Singapore same-day Asr keeps all five MUIS years and the rounding sensitivity",()=>{
 assert.deepEqual(rows.map(r=>r.year),[2023,2024,2025,2026,2027]);
 assert.deepEqual(rows.map(r=>r.days),[365,366,365,365,365]);
 assert.deepEqual(rows.map(r=>r.s57.within),[365,366,362,365,365]);
 assert.deepEqual(["raw","ordinary","trial","s57"].map(k=>sum(k,"within")),[1786,1822,1826,1823]);
 assert.deepEqual(["raw","trial","s57"].map(k=>sum(k,"exact")),[635,1121,1122]);
 assert.deepEqual(["lost","prior","lostOne","vacuum","far"].map(k=>sum("s57",k)),[210,39,0,66,0]);
 assert.equal(sum("trial","far"),19);
 assert.equal(Math.max(...rows.map(r=>r.s57.peak)),59.223);
 assert.deepEqual(rows[2].s57.misses,["2025-09-16","2025-09-17","2025-09-18"]);
 for(const model of ["raw","trial","ordinary","s55","s56","s57","s58","s59","s60","allowed"]){
  for(const r of rows){
   assert.equal(r[model].within+r[model].misses.length,r.days);
   assert.ok(r[model].exact<=r[model].within);
  }
 }
});
test("Two September 2025 printed Asr times cannot be matched within 60 seconds of either refracted shadow solution",()=>{
 assert.deepEqual(infeasible.map(d=>d.date),["2025-09-17","2025-09-18"]);
 assert.deepEqual(rows.flatMap(r=>r.allowed.misses),infeasible.map(d=>d.date));
 assert.ok(infeasible.every(d=>d.minSeconds>60&&d.maxSeconds>=d.minSeconds));
 assert.equal(sum("allowed","far"),0);
});
