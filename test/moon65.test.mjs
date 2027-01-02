import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import study from "../site/calendar/review/moon65.json" with {type:"json"};
import red from "../site/calendar/review/moon60.json" with {type:"json"};
const {keys,total,rows}=study;
test("General twilight uses exactly one source row for both Asr choices",()=>{
 assert.equal(rows.length,11);
 assert.equal(new Set(rows.map(r=>r.id)).size,10);
 assert.equal(new Set(rows.map(r=>r.sha256)).size,11);
 assert.equal(total.days,4016);
 assert.equal(total.corrected,2);
 assert.equal(rows.reduce((n,r)=>n+r.differing[5],0),3566);
 assert.equal(rows.reduce((n,r)=>n+r.ishaOverThree,0),3208);
 for(const r of rows){
  const u=new URL(r.url);
  assert.equal(u.searchParams.get("method"),"0");
  assert.equal(u.searchParams.get("both"),"true");
  const source=red.records.find(p=>p.sha256===r.redSha256);
  assert.equal(source.url,r.redSource);
  for(const key of ["latitude","longitude","year","timezone","id"])assert.equal(r[key],source[key]);
  assert.deepEqual(r.differing.slice(0,5),[0,0,0,0,0]);
  assert.equal(r.corrected,r.id==="6Y6XR"?2:0);
  assert.deepEqual(r.misses,[]);
  for(const model of r.models.slice(1)){
   assert.ok(model.worse.every(n=>n===0));
   for(const a of model.reviewed)assert.deepEqual(a.slice(1),[r.days,r.days,r.days]);
   for(const a of model.printed)assert.equal(a[1],r.days-r.corrected);
  }
 }
 for(const [m,s] of total.models.entries())for(const k of ["printed","reviewed","lost"])
  for(const [i,v] of s[k].entries())for(const [t,h] of v.entries())
   assert.equal(h,rows.reduce((n,r)=>n+r.models[m][k][i][t],0));
 assert.equal(rows[0].models[0].reviewed[5][1],365);
 assert.equal(red.records.find(r=>r.sha256===rows[0].redSha256).point[5][1],102);
});
test("Reproduce 4016 general schedules, preserving default and both Asr conventions",()=>{
 for(const r of rows){
  const {latitude,longitude,timezone,year}=r;
  const hash=createHash("sha256");
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
   const p={date,latitude,longitude,timezone,method:"moonsighting"};
   const raw=calc(p),standard=calc({...p,moonsightingProfile:"general-standard"});
   const hanafi=calc({...p,madhab:"hanafi",moonsightingProfile:"method-0"});
   const original=calc({...p,madhab:"hanafi"});
   for(const k of keys){
    const shift=k==="dhuhr"?5:k==="maghrib"?3:0;
    assert.equal(standard[k].utcMinute-raw[k].utcMinute,shift);
    assert.equal(hanafi[k].utcMinute-original[k].utcMinute,shift);
    if(k!=="asr")assert.deepEqual(standard[k],hanafi[k]);
   }
   for(const result of [raw,standard,hanafi])for(const k of keys)hash.update(result[k].utcMinute+"\n");
  }
  assert.equal(hash.digest("hex"),r.calculationHash);
 }
});
test("The London calculator links keep the explicit twilight and Asr choices",()=>{
 for(const tr of [false,true])for(const k of ["general-standard","method-0","method-2"]){
  const {get}=calculator("?moonLondon="+k,tr);
  const p=JSON.parse(get("source").textContent.match(/explainPrayerEvents\((\{[^)]*\})\);/)[1]);
  assert.equal(p.moonsightingProfile,k);
  assert.equal(p.madhab,k==="method-0"?"hanafi":"standard");
  assert.equal(p.date,"2026-06-21");
  for(const key of ["latitude","longitude","timezone"])assert.equal(p[key],rows[0][key]);
 }
});
