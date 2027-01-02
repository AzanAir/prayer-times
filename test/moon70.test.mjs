import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,explainPrayerEvents} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import report from "../site/calendar/review/moon70.json" with {type:"json"};
const {keys,modes,totals,rows}=report;
test("White and red calendars each cover the same six city-years, counted once per profile",()=>{
 assert.equal(rows.length,12);
 assert.equal(new Set(rows.map(r=>r.sha256)).size,12);
 assert.equal(rows.reduce((n,r)=>n+r.rollovers,0),108);
 assert.equal(rows.reduce((n,r)=>n+(r.ishaDifference?.[3]??0),0),2088);
 assert.deepEqual(modes,["white-standard","method-1","method-2","red-hanafi"]);
 for(const m of [1,2]){
  const batch=rows.filter(r=>r.method===m);
  assert.equal(new Set(batch.map(r=>r.id)).size,6);
  assert.equal(batch.reduce((n,r)=>n+r.days,0),2192);
  for(const h of [0,1])for(const i of keys.keys()){
   const result=totals[2*(m-1)+h][i];
   assert.deepEqual(result.slice(1),[2192,2192,2192]);
   for(const t of result.keys())assert.equal(result[t],batch.reduce((n,r)=>n+r.results[h][i][t],0));
  }
 }
});
test("Reproduce both Asr columns on all 12 calendars, with UTC dates preserved after midnight",()=>{
 for(const r of rows){
  const digest=createHash("sha256");
  let rollovers=0;
  assert.equal(r.misses.length,0);
  assert.equal(r.days,r.year===2024?366:365);
  for(let n=0;n<r.days;n++){
   const date=new Date(Date.UTC(r.year,0,1+n)).toISOString().slice(0,10);
   const times=[0,1].map(h=>calc({date,latitude:r.latitude,longitude:r.longitude,timezone:r.timezone,
    method:"moonsighting",madhab:h?"hanafi":"standard",moonsightingProfile:modes[(r.method-1)*2+h]}));
   for(const p of times)for(const k of keys)digest.update(p[k].utcMinute+"\n");
   for(const k of ["imsak",...keys])if(k!=="asr")assert.deepEqual(times[0][k],times[1][k]);
   assert.ok(times[1].asr.utcMinute>times[0].asr.utcMinute);
   rollovers+=times[0].isha.dayOffset;
  }
  assert.equal(rollovers,r.rollovers);
  assert.equal(digest.digest("hex"),r.predicted);
 }
});
test("Dual column previews respect the selected Asr and never accept a conflicting method",()=>{
 const opts={method:"moonsighting",latitude:51.521648,longitude:-0.1067255,timezone:"Europe/London",date:"2024-06-21"};
 for(const [moonsightingProfile,madhab,other] of [["red-hanafi","hanafi","standard"],["white-standard","standard","hanafi"]]){
  const input={...opts,moonsightingProfile,madhab};
  assert.throws(()=>calc({...input,madhab:other}),RangeError);
  assert.throws(()=>calc({...input,method:"mwl"}),RangeError);
  if(madhab==="hanafi")assert.throws(()=>calc({...input,madhab:undefined}),RangeError);
  const p=calc(input);
  assert.deepEqual(explainPrayerEvents(input).events,p);
  for(const tr of [false,true]){
   const {get}=calculator("?moonLondon="+moonsightingProfile+"&date="+opts.date,tr);
   const ui=JSON.parse(get("source").textContent.match(/explainPrayerEvents\((\{[^)]*\})\);/)[1]);
   assert.equal(ui.moonsightingProfile,moonsightingProfile);
   assert.equal(ui.madhab,madhab);
   assert.equal(ui.date,opts.date);
   assert.deepEqual(calc(ui),p);
  }
 }
});
