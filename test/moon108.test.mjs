import {beforeLocalMorning} from "./moon-history.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,explainPrayerEvents as explain} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import data from "../site/calendar/review/moon108.json" with {type:"json"};
import sweep from "../site/calendar/review/moon108-sweep.json" with {type:"json"};
test("Polar transitions retain the opposite event and every unrelated clock",()=>{
 assert.equal(data.rows.length,100);
 const sites=new Set();
 for(const r of data.rows){
  const {latitude,longitude,timezone,madhab,profile:moonsightingProfile}=r;
  const q={latitude,longitude,timezone,madhab,moonsightingProfile,method:"moonsighting"};
  if(r.pin){
   const h=createHash("sha256");
   for(let i=1;i<=r.days;i++){
    const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
    const sample={...q,date};
   h.update(JSON.stringify(beforeLocalMorning(sample,calc(sample))));
   }
   assert.equal(h.digest("hex"),r.digest);
   if(madhab==="standard")assert.equal(r.pin,r.digest);
  }
  for(const {date,key,before,after,solar} of r.changes){
   sites.add(r.id+date);
   assert.ok(before>3&&after!==null&&after<=1&&Math.abs(solar)<=1);
   const {events:e,details:d}=explain({...q,date});
   const other=key==="isha"?"fajr":"isha";
   assert.ok(e[other].estimated&&!e[key].estimated);
   assert.ok(d[other].polarSubstitution&&!d[key].polarSubstitution);
   assert.equal(d[key].solarDepressionDegrees,18);
   assert.equal(d[key].baseUtcMs+d[key].roundingMs,e[key].utcMinute*60000);
   assert.equal(e.imsak.utcMinute,e.fajr.utcMinute-10);
   for(const highLatitude of ["seventh","half"]){
    const old=calc({...q,date,highLatitude});
    assert.ok(old[key].estimated);
    assert.deepEqual(key==="isha"?{...old,isha:e.isha}:{...old,fajr:e.fajr,imsak:e.imsak},e);
   }
  }
 }
 assert.equal(sites.size,21);
 for(const lang of [false,true]){
  const {get}=calculator("?moonArctic=SYTL9&date=2026-11-27",lang);
  assert.match(get("warning").textContent,lang?/Yatsı yerel 18°/:/Isha uses the local 18°/);
 }
});
test("Svalbard clocks with equal or reversed order are not adopted",()=>{
 for(const holdout of [false,true]){
  const rows=data.ledger.filter(r=>r.holdout===holdout);
  assert.equal(rows.length,78);
  assert.equal(rows.filter(r=>r.printedGap!==null&&r.printedGap<=0).length,holdout?18:19);
  assert.ok(rows.every(r=>r.engineGap>0));
  assert.equal(rows.filter(r=>Math.abs(r.now)<=3).length,1);
 }
 for(const key of ["lost","gained"])assert.equal(data.trials.reduce((n,t)=>n+t[key],0),key==="lost"?198:100);
 assert.equal(sweep.length,12);
 for(const r of sweep){
  assert.equal(r.changed,r.sites===29&&!["default","method-2"].includes(r.profile)?65:0);
  assert.equal(r.solar[1],r.changed);
  assert.equal(r.overlap,0);
  assert.deepEqual(r.issues,[]);
 }
});
