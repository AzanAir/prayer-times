import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {yearModel} from "../research/mwl51-model.mjs";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/mwl51.json",import.meta.url)));
test("MWL 2010 printed clock comparison keeps missing pages, cells and losses visible",()=>{
 const counts={GB:[16,5809,5740,5809,5809,5809,5809,5731],DE:[21,7665,7636,7665,7665,7665,7665,7483],FI:[19,6935,6800,6935,6935,6926,6930,6755]};
 for(const [code,[n,days,...within]] of Object.entries(counts)){
  const r=report.regions[code];
  assert.equal(new Set(r.cities.map(c=>c.id)).size,n);
  assert.equal(r.days,days);
  assert.equal(r.cities.reduce((v,c)=>v+c.days,0),days);
  assert.deepEqual(r.total.map(c=>c.trial[3]),within);
  for(const [i,t] of r.total.entries()){
   assert.equal(t.n,days-(code==="DE"&&i===5?1:code==="FI"&&i===4?4:0));
   for(const k of ["base","trial","lost","gain"]){
    for(let j=0;j<4;j++)assert.equal(t[k][j],r.cities.reduce((s,c)=>s+c.events[i][k][j],0));
   }
   assert.deepEqual(t.trial,t.base.map((a,j)=>a+t.gain[j]-t.lost[j]));
  }
  assert.ok(r.total[5].lost[3]>0);
  assert.equal(r.unmarkedIsha.base[3],0);
  assert.ok(r.unmarkedIsha.trial[3]*100>=99*r.unmarkedIsha.n);
 }
});
test("Reproduce 56 annual estimates without an external calendar",()=>{
 for(const [code,region] of Object.entries(report.regions)){
  for(const c of region.cities){
   const {list,ratio}=yearModel(c,2010,c.height);
   assert.equal(list.length,365);
   assert.ok(Math.abs(ratio-c.ratio)<1e-10);
   const hash=createHash("sha256");
   for(const [i,r] of list.entries()){
    const date=new Date(Date.UTC(2010,0,i+1)).toISOString().slice(0,10);
    if(c.name==="Bristol"&&date.startsWith("2010-08"))continue;
    const shift=({GB:0,DE:60,FI:120})[code]+(date>="2010-03-28"&&date<"2010-10-31"?60:0);
    assert.ok(r.every(Number.isFinite));
    hash.update([date,...r.map(v=>Math.round(v)+shift)].join(",")+"\n");
   }
   assert.equal(hash.digest("hex"),c.digest,c.id);
  }
 }
 const london=report.regions.GB.cities.find(c=>c.id==="5ZFPR");
 assert.ok(london.events.every(e=>e.trial[3]===365));
 assert.throws(()=>yearModel(london,2026,london.height),RangeError);
 assert.throws(()=>yearModel(london,2010,NaN),RangeError);
});
test("MWL kilometre probes count each twilight once and retain the original catalogue score",()=>{
 const read=k=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+k+".json",import.meta.url)));
 const probes=read("mwl52"),regions={...report.regions,...read("france51").regions,...read("belgium51").regions};
 const all=[];
 for(const [code,region] of Object.entries(regions)){
  for(const city of region.cities)for(const k of [0,5]){
   const x=probes[code][city.id][report.keys[k]];
   assert.equal(x.n,city.events[k].n);
   assert.equal(x.within,city.events[k].trial[3]);
   assert.equal(x.n-x.within,x.missMarked+x.missUnmarked);
   assert.ok(x.sensitiveMiss<=Math.min(x.sensitive,x.n-x.within));
   all.push(x);
  }
 }
 assert.equal(all.length,176);
 assert.deepEqual(["n","missMarked","missUnmarked","sensitive","sensitiveMiss"].map(k=>all.reduce((n,x)=>n+x[k],0)),[64106,1049,63,2149,753]);
 assert.equal(Math.max(...all.map(x=>x.maxChange)),29);
 for(const dir of ["north","south","east","west"])assert.ok(all.some(x=>x.probes[dir].lost>0));
});
