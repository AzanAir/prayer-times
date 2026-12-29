import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const study=JSON.parse(readFileSync(new URL("../site/calendar/review/isna45.json",import.meta.url)));
const {results:{all,...sites}}=study;
test("Austin 55-second transfer reports distinct 15° controls and preserves tolerance losses",()=>{
 assert.deepEqual(Object.values(sites).map(v=>v.n),[297,973,1095,365,31,61]);
 assert.equal(all.n,2822);
 for(const key of ["raw","standard","full"]){
  const values=Object.values(sites).map(v=>v[key]);
  for(const field of ["hits","loss"])for(let i=0;i<4;i++){
   assert.equal(all[key][field][i],values.reduce((s,v)=>s+v[field][i],0));
  }
  assert.equal(all[key].outside,0);
  assert.ok(all[key].peakSeconds<=60);
  assert.equal(all[key].peakSeconds,Math.max(...values.map(v=>v.peakSeconds)));
 }
 assert.deepEqual([all.raw.hits[1],all.standard.hits[1],all.full.hits[1]],[2601,2709,2727]);
 assert.deepEqual(all.standard.loss,[240,0,0,0]);
 assert.deepEqual([sites.ocean.standard.loss[0],sites.cleveland.standard.loss[0]],[176,64]);
 assert.deepEqual([sites.austin.standard.hits[1],sites.king.standard.hits[1]],[297,860]);
});
test("A common Austin guard encounters a lost exact match before its first one-minute recovery",()=>{
 for(const r of [study,study.dual]){
  assert.equal(r.firstLoss.site,"ocean");
  assert.equal(r.earliestGain.site,"king");
  assert.ok(r.firstLoss.seconds<r.earliestGain.seconds&&r.earliestGain.seconds<r.lastAustin.seconds);
 }
 assert.equal(study.beforeLoss.hits[1],all.raw.hits[1]);
 assert.equal(study.beforeLoss.loss[0],0);
 assert.equal(study.atAustin.loss[0],95);
 assert.equal(study.limits.length,31);
 const last=study.limits.filter(r=>r.loss[0]===0).at(-1);
 assert.deepEqual([last.limit,last.hits[1],last.outside],[57,1164,0]);
});
