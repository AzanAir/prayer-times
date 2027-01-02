import {beforeLocalMorning} from "./moon-history.mjs";
import transitions from "../site/calendar/review/moon108.json" with {type:"json"};
import horizons from "../site/calendar/review/moon107.json" with {type:"json"};
import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {runInNewContext} from "node:vm";
import {site} from "./calculator-helper.mjs";
import {calculatePrayerEvents,explainPrayerEvents} from "../dist/index.js";
import white from "../site/calendar/review/moon86.json" with {type:"json"};
import general from "../site/calendar/review/moon85.json" with {type:"json"};
import summer from "../site/calendar/review/moon105.json" with {type:"json"};
import winter from "../site/calendar/review/moon104.json" with {type:"json"};
const input=({latitude,longitude,timezone,madhab,moonsightingProfile},date)=>({
 latitude,longitude,timezone,madhab,moonsightingProfile,date,method:"moonsighting"
});
test("option 1 and option 0 share the same printed Asr columns",()=>{
 assert.equal(white.filter(r=>r.madhab==="standard").reduce((n,r)=>n+r.ishaDifferences,0),1073);
 for(const r of white){
  const pair=general.find(g=>g.id===r.id&&g.year===r.year&&g.madhab===r.madhab);
  assert.notEqual(pair.sha256,r.sha256);
  assert.ok(r.url.includes("method=1&both=true"));
  for(const key of ["base","now","changed","jpl","unordered"])assert.deepEqual(r[key],pair[key]);
 }
});
for(const [label,rows] of [["General",general],["white",white]]){
test(label+" profiles reproduce six annual schedules and independent comparisons",()=>{
 assert.equal(rows.length,12);
 assert.equal(rows.reduce((n,r)=>n+r.changed,0),751);
 for(const r of rows){
  assert.equal(r.observed,r.days);
  assert.equal(r.jpl[1],r.changed);
  assert.deepEqual(r.worse,[]);
  assert.deepEqual(r.lost,[0,0,0,0]);
  const digest=createHash("sha256");
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   digest.update(JSON.stringify(beforeLocalMorning(input(r,date),calculatePrayerEvents(input(r,date)))));
  }
  const revision=winter.rows.find(x=>x.id===r.id&&x.sha256===r.sha256);
  const updated=revision.digests[revision.profiles.indexOf(r.moonsightingProfile)];
  if(!revision.changed)assert.equal(updated,r.digest);
  const current=summer.rows.find(x=>x.id===r.id&&x.profile===r.moonsightingProfile);
  assert.equal(current.previous,updated);
  const horizon=horizons.rows.find(x=>x.sha256===current.sha256&&x.profile===current.profile);
  assert.equal(horizon.previous,current.digest);
  const revision108=transitions.rows.find(x=>x.sha256===horizon.sha256&&x.profile===horizon.profile);
  assert.equal(revision108.previous,horizon.digest);
  assert.equal(digest.digest("hex"),revision108.digest);
 }
});
test(label+" Tromsø uses both local shadows and Longyearbyen preserves close estimates",()=>{
 const browser=runInNewContext(site("engine.js")+"\nAzanAir");
 for(const r of rows.filter(r=>r.id==="SYTL9")){
  const q=input(r,"2026-06-21"),{events,details}=explainPrayerEvents(q);
  const standard=r.madhab==="standard";
  assert.equal(details.asr.shadowLengths,standard?1:2);
  assert.equal(events.asr.time,standard?"17:58":"19:30");
  assert.equal(events.asr.estimated,false);
  assert.equal(browser.calculatePrayerEvents(q).asr.time,events.asr.time);
 }
 const point=rows.find(r=>r.id==="MQ97H"&&r.madhab==="standard");
 for(const [date,time] of [["2027-04-18","17:00"],["2027-04-19","17:03"]]){
  const {asr}=calculatePrayerEvents(input(point,date));
  assert.equal(asr.time,time);
  assert.ok(asr.estimated);
 }
});
}
