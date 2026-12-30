import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=k=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+k+".json",import.meta.url)));
const r=read("morocco47");
test("Habous dated controls remain separate from the yearless calendar",()=>{
 const original=read("atlas46").moroccoSrtm.total.sunrise;
 assert.equal(r.sourceYear,null);
 assert.equal(r.offsetMinutes,60);
 assert.deepEqual(r.official.base,original.base);
 assert.deepEqual(r.official.trial,original.models.earlier.hits);
 assert.equal(r.official.n,1380);
 assert.equal(r.joint.n,366);
 assert.equal(Object.keys(r.cities).length,14);
 assert.equal(r.cities.GCXB9,undefined);
 assert.ok(Object.values(r.cities).every(c=>c.n===366));
 assert.equal(r.maxNoonError,1);
 assert.deepEqual([r.civil.n,r.civil.trial[3]],[5124,4536]);
});
test("Four seasons partition the archive once and preserve all previous sunrise matches",()=>{
 const total=r.sensitivity[2020];
 assert.deepEqual(total.trial,[1328,3741,5050,5124]);
 assert.deepEqual(total.base,[65,1474,2621,4149]);
 assert.deepEqual(Object.keys(r.seasonal),["DJF","MAM","JJA","SON"]);
 assert.deepEqual(Object.values(r.seasonal).map(s=>s.n),[1274,1288,1288,1274]);
 for(const rows of [r.cities,r.seasonal]){
  for(const key of ["base","trial","lost","gained"]){
   for(let i=0;i<4;i++)assert.equal(Object.values(rows).reduce((sum,r)=>sum+r[key][i],0),total[key][i]);
  }
 }
 for(const s of [...Object.values(r.seasonal),...Object.values(r.sensitivity)]){
  assert.deepEqual(s.lost,[0,0,0,0]);
  assert.deepEqual(s.trial.map((n,i)=>n-s.base[i]),s.gained);
 }
 assert.deepEqual([r.sensitivity[2023].n,r.sensitivity[2023].trial[3]],[5110,5108]);
});
