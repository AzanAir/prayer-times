import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const study=JSON.parse(readFileSync(new URL("../site/calendar/review/atlas46.json",import.meta.url)));
test("Atlas horizons retain all four tolerances, denominators and individual losses",()=>{
 for(const g of Object.values(study))for(const [key,r] of Object.entries(g.total)){
  const rows=Object.values(g.sites).map(s=>s.events[key]);
  const sum=f=>rows.reduce((n,x)=>n+f(x),0);
  assert.equal(sum(x=>x.n),r.n);
  for(const [name,model] of Object.entries(r.models))for(let k=0;k<4;k++){
   assert.equal(sum(x=>x.base[k]),r.base[k]);
   assert.equal(r.base[k]+model.gain[k]-model.loss[k],model.hits[k]);
   for(const field of ["hits","gain","loss"])assert.equal(sum(x=>x.models[name][field][k]),model[field][k]);
  }
 }
});
test("Tétouan station and elevation raster stay separate with no clock history",()=>{
 const a=study.morocco,b=study.moroccoSrtm;
 assert.deepEqual([a.sites.SLED5.height,b.sites.SLED5.height],[5,124]);
 assert.deepEqual(a.total.sunrise.base,b.total.sunrise.base);
 assert.equal(a.total.sunrise.models.guarded.hits[3],1366);
 assert.equal(a.total.sunrise.models.guarded.hits[3]*100<99*1380,true);
 assert.deepEqual(b.total.sunrise.models.earlier.hits,[378,927,1314,1380]);
 assert.deepEqual(b.total.sunrise.models.earlier.loss,[0,0,0,0]);
 assert.equal(b.total.sunrise.models.dip.loss[0],11);
 assert.equal(b.sites.SLED5.events.sunrise.models.earlier.gain[3],14);
});
test("Tunisia checks 2027 separately, with the three-minute threshold applied before scoring",()=>{
 assert.equal(study.tunisia2027.digest,"26c187874da4f4ff9771ea4848311474c015fea041b30eee957be023a2c119f1");
 for(const [key,n,gain] of [["fajr",40,1],["maghrib",68,2],["isha",40,1]]){
  for(const group of [study.tunisia,study.tunisia2027]){
   const r=group.total[key];
   assert.equal(r.n,group===study.tunisia?n:12);
   assert.equal(r.models.large.hits[3],r.n);
   assert.equal(group.sites["INM Gafsa"].events[key].models.large.gain[3],gain);
   assert.deepEqual(r.models.large.loss,[0,0,0,0]);
  }
 }
});
