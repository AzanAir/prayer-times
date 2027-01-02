// Confirm both Asr choices and both routing paths against the prior build.
import {readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {createCatalogCalculator} from "../dist/index.js";
import prior from "../site/calendar/review/moon60.json" with {type:"json"};
const points=JSON.parse(readFileSync("../location-catalog/locations.json"));
const solar=JSON.parse(readFileSync("test-data/private/swarm/moon88/de421.json"));
const baseline=await import(pathToFileURL(process.argv[2]));
const before=baseline.createCatalogCalculator(points),after=createCatalogCalculator(points);
const controls=Object.keys(solar);
assert.deepEqual(controls,[...new Set(prior.records.map(r=>r.id))]);
const dates=Array.from({length:1826},(_,i)=>new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10));
const rows=[];
for(const id of controls){
 const {city,latitude,longitude,timezone,countryCode}=points.find(p=>p.id===id);
 const r={id,city,latitude,longitude,timezone,countryCode,days:dates.length,noon:[0,0,0,0],evening:[0,0,0,0]};
 const digest=createHash("sha256");
 for(const [i,date] of dates.entries())for(const madhab of ["standard","hanafi"]){
  const q={method:"moonsighting",date,madhab};
  const a=before(id,q),b=after(id,q);
  assert.deepEqual(after(id,{...q,catalogProfile:"standard"}),a);
  assert.deepEqual({...b,dhuhr:a.dhuhr,maghrib:a.maghrib},a);
  assert.equal(b.dhuhr.utcMinute-a.dhuhr.utcMinute,5);
  assert.equal(b.maghrib.utcMinute-a.maghrib.utcMinute,3);
  assert.ok(!b.maghrib.estimated&&!b.dhuhr.estimated);
  digest.update(JSON.stringify(b));
  if(madhab==="standard")for(const [k,e] of [b.dhuhr,b.maghrib].entries()){
   const delta=Math.abs(e.utcMinute-solar[id][i][k]);
   for(let j=delta;j<=3;j++)(k?r.evening:r.noon)[j]++;
  }
 }
 r.digest=digest.digest("hex");
 rows.push(r);
 console.log(id,r.noon,r.evening);
}
for(const date of ["2026-03-20","2027-06-21","2028-02-29","2029-09-22","2030-12-21"]){
 for(const {id} of points){
  if(controls.includes(id)||["BJU89","5ACS4","A9PTY"].includes(id))continue; // Separate replay in catalog99.mjs
  const q={method:"moonsighting",date};
  assert.deepEqual(after(id,q),before(id,q));
 }
}
writeFileSync("site/calendar/review/catalog88.json",JSON.stringify(rows,null,2)+"\n");
