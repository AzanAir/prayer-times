import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createCatalogCalculator,calculatePrayerEvents} from "../dist/index.js";
import points from "../site/calendar/review/catalog88.json" with {type:"json"};
import tables from "../site/calendar/review/moon88.json" with {type:"json"};
import previous from "../site/calendar/review/moon60.json" with {type:"json"};
const calc=createCatalogCalculator(points);
const method="moonsighting";
test("committee margins apply only by exact catalog ID with no explicit profile",()=>{
 assert.equal(points.length,19);
 assert.deepEqual(points.map(p=>p.id),[...new Set(previous.records.map(r=>r.id))]);
 for(const p of points){
  for(const date of ["2025-12-31","2026-01-01","2028-02-29","2030-12-31","2031-01-01"]){
   for(const madhab of ["standard","hanafi"]){
    const q={date,madhab,method};
    const bare=calculatePrayerEvents({...p,...q});
    assert.deepEqual(calc(p,q),bare);
    assert.deepEqual(calc(p.id,{...q,catalogProfile:"standard"}),bare);
    const local=calc(p.id,q);
    assert.deepEqual({...local,dhuhr:bare.dhuhr,maghrib:bare.maghrib},bare);
    const within=date>="2026-01-01"&&date<="2030-12-31";
    assert.equal(local.dhuhr.utcMinute-bare.dhuhr.utcMinute,within?5:0);
    assert.equal(local.maghrib.utcMinute-bare.maghrib.utcMinute,within?3:0);
    for(const moonsightingProfile of madhab==="standard"?["method-2","white-standard","general-standard"]:["red-hanafi","method-1","method-0"]){
     assert.deepEqual(calc(p.id,{...q,moonsightingProfile}),calculatePrayerEvents({...p,...q,moonsightingProfile}));
    }
   }
  }
  for(const patch of [{id:"other"},{countryCode:"ZZ"},{latitude:p.latitude+.000001},{longitude:p.longitude+.000001},{timezone:"UTC"}]){
   const point={...p,...patch},q={date:"2027-03-20",method};
   assert.deepEqual(createCatalogCalculator([point])(point.id,q),calculatePrayerEvents({...point,...q}));
  }
 }
});
test("three unseen option 0 calendars reproduce saved predictions in both columns",()=>{
 assert.equal(tables.reduce((n,r)=>n+r.days,0),1096);
 for(const r of tables){
  assert.ok(r.now.every(a=>a[1]===r.days));
  assert.ok(r.loss.flat().every(x=>x===0));
  const saved=[];
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i+1)).toISOString().slice(0,10);
   const a=calc(r.id,{method,date}),b=calc(r.id,{method,date,madhab:"hanafi"});
   assert.deepEqual({...a,asr:b.asr},b);
   saved.push([date,a.dhuhr.utcMinute,a.maghrib.utcMinute]);
  }
  assert.equal(createHash("sha256").update(JSON.stringify(saved)).digest("hex"),r.prediction);
 }
});
test("both Asr choices reproduce five-year digests for every reviewed ID",()=>{
 for(const r of points){
  assert.equal(r.days,1826);
  assert.equal(r.noon[1],r.days);
  assert.equal(r.evening[1],r.days);
  const digest=createHash("sha256");
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
   for(const madhab of ["standard","hanafi"])digest.update(JSON.stringify(calc(r.id,{method,date,madhab})));
  }
  assert.equal(digest.digest("hex"),r.digest);
 }
});
