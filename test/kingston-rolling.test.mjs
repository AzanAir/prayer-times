import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=id=>JSON.parse(readFileSync(new URL("../site/calendar/review/kingston-"+id+".json",import.meta.url)));
const {trials,control}=read("rolling");
const baseline=read("free").rows;
test("Kingston forecasts retain month starts, transition misses and all original scores",()=>{
 const sum=(r,k,n)=>Object.values(r.years).reduce((a,v)=>a+v[k].counts[n],0);
 assert.deepEqual(trials.map(t=>[t.size,t.carry,sum(t,"trial",1)]),[[7,true,972],[7,false,921],[1,true,955],[3,true,965],[14,true,971],[30,true,965]]);
 for(const t of trials){
  assert.equal(sum(t,"raw",1),761);
  assert.equal(sum(t,"raw",3),973);
  for(const [year,r] of Object.entries(t.years)){
   assert.equal(r.days,baseline[year].days);
   assert.equal(r.raw.counts[1],baseline[year].raw.within);
   for(const k of ["raw","trial","s60","s90","s120"]){
    const c=r[k].counts;
    assert.ok(c.every((v,i)=>v<=r.days&&(!i||v>=c[i-1])));
   }
  }
 }
 const rows=Object.values(trials[0].years);
 assert.deepEqual(rows.flatMap(r=>r.misses),[{date:"2025-03-09",delta:-2}]);
 assert.deepEqual(rows.flatMap(r=>r.repeated),["2025-03-09"]);
 assert.deepEqual([0,1,2,3].map(i=>rows.reduce((s,r)=>s+r.trial.loss[i],0)),[14,0,0,0]);
 assert.equal(sum(trials[0],"s60",1),898);
 assert.equal(control.raw.counts[1],baseline.London.raw.within);
 assert.deepEqual(control.trial.loss,[8,0,0,0]);
});
