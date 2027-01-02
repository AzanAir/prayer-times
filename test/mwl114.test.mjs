import {createHash} from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import {yearModel} from "../research/mwl51-model.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
import report from "../site/calendar/review/mwl114.json" with {type:"json"};
const {keys,regions,unmatched}=report;
test("MWL 2010 three new volumes distinguish national and city-level losses",()=>{
 const cities=Object.values(regions).flatMap(r=>r.cities);
 assert.equal(new Set(cities.map(c=>c.id)).size,35);
 assert.equal(unmatched.length,14);
 const misses=cities.flatMap(c=>c.misses.map(m=>({...m,name:c.name})));
 assert.equal(misses.length,101);
 assert.equal(misses.filter(m=>m.changes.some(v=>Math.abs(v)>3)).length,76);
 assert.deepEqual(misses.filter(m=>Math.abs(m.base)<=3).map(m=>[m.name,m.date,m.key,m.trial]),[
  ["Aalborg","2010-05-10","isha",-16],["Aalborg","2010-05-11","isha",-16],
  ["Dublin","2010-07-19","fajr",15],["Zaanstad","2010-07-15","fajr",15]]);
 for(const [code,r] of Object.entries(regions)){
  const days=r.cities.length*365;
  assert.equal(days,r.direct.n+r.marked.n);
  assert.equal(r.direct.base[3],0);
  assert.deepEqual(r.total.map(e=>e.trial[3]),{DK:[3284,3285,3285,3285,3285,3262],IE:[2896,2920,2920,2920,2920,2911],NL:[6540,6570,6570,6570,6570,6556]}[code]);
  for(const [j,e] of r.total.entries()){
   assert.equal(e.n,days);
   assert.ok(100*e.trial[3]>=99*days);
   for(let t=0;t<=3;t++){
    assert.equal(e.trial[t],e.base[t]+e.gain[t]-e.lost[t]);
    for(const k of ["trial","base","gain","lost"])assert.equal(e[k][t],r.cities.reduce((v,c)=>v+c.events[j][k][t],0));
   }
  }
 }
});
test("MWL 2010 replays all 35 original point calculations and historical forecasts",()=>{
 for(const r of Object.values(regions))for(const p of r.cities){
  const {latitude,longitude,timezone,elevation,code}=p;
  const {list}=yearModel(p,2010,elevation);
  const h=createHash("sha256");
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2010,0,i+1)).toISOString().slice(0,10);
   const times=calculatePrayerEvents({latitude,longitude,timezone,date,method:"mwl"});
   const original=keys.map(k=>+times[k].time.slice(0,2)*60+ +times[k].time.slice(-2));
   const offset=(code==="IE"?0:60)+(date>="2010-03-28"&&date<"2010-10-31"?60:0);
   h.update(JSON.stringify([date,original,list[i].map(v=>Math.round(v)+offset)]));
  }
  assert.equal(h.digest("hex"),p.digest,p.id);
 }
});
