import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateTunisiaTimetableTrial,createCatalogCalculator} from "../dist/index.js";
import data from "../site/calendar/review/inm89.json" with {type:"json"};
import sweep from "../site/calendar/review/inm89-sweep.json" with {type:"json"};
import points from "../research/calculator-cities.json" with {type:"json"};
const method="tunisia",calc=createCatalogCalculator(points);
test("INM sheets keep reminders distinct and count repeated dates only once",()=>{
 assert.equal(data.results.length,6);
 assert.equal(data.results.reduce((n,r)=>n+r.fresh[1],0),175);
 assert.equal(data.results.reduce((n,r)=>n+r.events[0].n,0),150);
 for(const r of data.results){
  const h=createHash("sha256");
  for(let i=0;i<30;i++){
   const date=new Date(Date.parse(r.start)+86400000*i).toISOString().slice(0,10);
   const a=calculatePrayerEvents({method,date,latitude:r.latitude,longitude:r.longitude,timezone:"Africa/Tunis"});
   const b=calculateTunisiaTimetableTrial({site:r.site,date});
   h.update(JSON.stringify([a,b]));
  }
  assert.equal(h.digest("hex"),r.digest);
  assert.equal(r.events[1].trial[1],30);
  assert.equal(r.events[1].worse,0);
  if(r.site==="kairouan"&&r.year===2026){
   assert.equal(r.weekdayIssues.length,5);
   assert.equal(r.events[0].trial[1],18);
   assert.equal(r.reminderDip[1],30);
  }
  if(r.site==="bizerte"&&r.year===2026)assert.equal(r.events[0].n,0);
 }
 assert.deepEqual(data.summary.map(r=>[r.id,r.days,r.overlap,r.worse,r.now[1]]),[["6B3BY",70,2,0,70],["JL2RS",66,2,0,66]]);
});
test("Kairouan and Bizerte change only catalog Maghrib, with both Asr choices",()=>{
 for(const r of sweep){
  const h=createHash("sha256");
  const p=points.find(p=>p.id===r.id);
  let changes=0;
  for(let i=0;i<730;i++)for(const madhab of ["standard","hanafi"]){
   const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
   const q={method,date,madhab};
   const a=calc(p,q),b=calc(p.id,q);
   assert.deepEqual(calc(p.id,{...q,catalogProfile:"standard"}),a);
   assert.deepEqual({...b,maghrib:a.maghrib},a);
   if(a.maghrib.utcMinute===b.maghrib.utcMinute)assert.deepEqual(a,b);
   else{
    if(madhab==="standard")changes++;
    assert.ok(b.maghrib.estimated);
    assert.ok([1,2].includes(b.maghrib.utcMinute-a.maghrib.utcMinute));
   }
   h.update(JSON.stringify(b));
  }
  assert.equal(changes,r.changes);
  assert.equal(r.solar[1],730);
  assert.equal(h.digest("hex"),r.digest);
  const q={method,date:"2026-03-20"};
  for(const extra of [{date:"2024-12-31"},{date:"2027-01-01"},{regionalProfile:"tunis"},{regionalProfile:"tunisia-solar"},{regionalProfile:"tunisia-2"},{method:"mwl"}])
   assert.deepEqual(calc(p.id,{...q,...extra}),calc(p,{...q,...extra}));
  for(const extra of [{id:"FAKE1"},{latitude:p.latitude+.000001},{longitude:p.longitude+.000001},{timezone:"UTC"},{countryCode:"FR"}]){
   const point={...p,...extra};
   assert.deepEqual(createCatalogCalculator([point])(point.id,q),calc(point,q));
  }
 }
});
