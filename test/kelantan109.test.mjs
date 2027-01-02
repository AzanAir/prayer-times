import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,createCatalogCalculator} from "../dist/index.js";
import report from "../site/calendar/review/kelantan109.json" with {type:"json"};
const run=createCatalogCalculator([]);
const samples=[
 [{latitude:6.1254,longitude:102.2381},"KTN01","2022-05-31","20:34"],
 [{latitude:5.7025,longitude:101.8432},"KTN02","2022-05-11","20:29"]
];
const point={countryCode:"MY",timezone:"Asia/Kuala_Lumpur"};
test("Explicit local GPS routing uses only verified interiors and preserves manual Kelantan choices",()=>{
 for(const [coords,zone,date,exact] of samples)for(const madhab of ["standard","hanafi"]){
  const p={...point,...coords},o={date,method:"JAKIM",madhab},opt={...o,catalogProfile:"local"};
  const a=calc({...p,...o}),b=run(p,opt);
  assert.deepEqual(run(p,o),a);
  assert.deepEqual(run(p,{...o,catalogProfile:"standard"}),a);
  assert.deepEqual(b,calc({...p,...o,jakimIshaZone:zone}));
  assert.deepEqual({...a,isha:b.isha},b);
  assert.notEqual(a.isha.time,b.isha.time);
  assert.notEqual(b.isha.time,exact);
  assert.equal(run(p,{...opt,jakimRegion:"kelantan"}).isha.time,exact);
  const manual={jakimIshaZone:zone==="KTN01"?"KTN02":"KTN01"};
  assert.deepEqual(run(p,{...opt,...manual}),calc({...p,...o,...manual}));
  for(const patch of [{date:"2021-12-31"},{date:"2028-01-01"},{method:"mwl"}])
   assert.deepEqual(run(p,{...opt,...patch}),calc({...p,...o,...patch}));
  for(const patch of [{countryCode:undefined},{countryCode:"TH"},{timezone:"Asia/Kuching"},{latitude:6.1254,longitude:102.224}])
   assert.deepEqual(run({...p,...patch},opt),calc({...p,...patch,...o}));
  assert.throws(()=>run(p,{...opt,date:"2026-02-29"}),RangeError);
 }
});
test("12 reference points in 2026 and five additional years at the two affected points",()=>{
 assert.equal(report.rows.length,22);
 const counts=[0,0,0,0];
 for(const r of report.rows){
  const {latitude,longitude,timezone}=r;
  const h=createHash("sha256");
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   h.update(JSON.stringify(run({latitude,longitude,timezone,countryCode:"MY"},{date,method:"jakim",catalogProfile:"local"})));
  }
  assert.equal(h.digest("hex"),r.digest);
  assert.equal(r.worse,0);
  for(const e of r.events.slice(0,5))assert.deepEqual(e.point,e.local);
  if(r.auto)assert.equal(r.events[5].local[1],r.days);
  if(r.year===2026){
   const e=r.events[5];
   [e.point[1],e.local[1],e.point[3],e.local[3]].forEach((n,j)=>counts[j]+=n);
  }
 }
 assert.deepEqual(counts,[2970,3687,4177,4380]);
 assert.deepEqual(report.ids,["PLL9H"]);
 assert.equal(report.grid.reduce((n,r)=>n+r.cells,0),20330);
 assert.ok(report.grid.every(r=>!r.worse&&r.centres===4*r.cells&&r.edges>0));
});
