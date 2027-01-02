import {beforeLocalMorning} from "./moon-history.mjs";
import localEvenings from "../site/calendar/review/moon119.json" with {type:"json"};
import transitions from "../site/calendar/review/moon108.json" with {type:"json"};
import horizons from "../site/calendar/review/moon107.json" with {type:"json"};
import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,explainPrayerEvents as explain,calculateCheckedOvernightEvents as checked} from "../dist/index.js";
import report from "../site/calendar/review/moon105.json" with {type:"json"};
import first from "../site/calendar/review/moon105-first.json" with {type:"json"};
import boundary from "../site/calendar/review/moon105-boundary.json" with {type:"json"};
import nights from "../site/calendar/review/moon105-nights.json" with {type:"json"};
import control from "../site/calendar/review/moon105-control.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const point={latitude:67.212628,longitude:23.363697,timezone:"Europe/Stockholm",date:"2025-05-30",method:"moonsighting"};
test("Pajala uses the preceding 62 minutes only for explicit General and white under default resolution",()=>{
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"]]){
  const q={...point,madhab,moonsightingProfile};
  const {events:e,details:d}=explain(q);
  assert.deepEqual([e.fajr.time,e.fajr.dayOffset,e.sunrise.time],["00:46",0,"00:55"]);
  assert.equal(checked(q,false).events.fajr.utcMinute,e.fajr.utcMinute);
  assert.equal(e.imsak.utcMinute,e.fajr.utcMinute-10);
  for(const key of ["fajr","imsak"]){
   assert.equal(d[key].precedingNightMinutes,62);
   assert.equal(d[key].baseUtcMs+d[key].adjustmentMinutes*60000+d[key].roundingMs,e[key].utcMinute*60000);
  }
  for(const patch of [{highLatitude:"half"},{highLatitude:"seventh"},{polar:"nearest-day"}]){
   const b=explain({...q,...patch});
   assert.equal(b.details.fajr.precedingNightMinutes,undefined);
   assert.equal(e.isha.time,"00:14");
   assert.equal(b.events.isha.time,["method-1","white-standard"].includes(moonsightingProfile)?"02:37":"01:22");
   assert.equal(b.details.isha.minimumTwilightMinutes,undefined);
   assert.deepEqual({...e,fajr:b.events.fajr,imsak:b.events.imsak,isha:b.events.isha},b.events);
  }
 }
 for(const moonsightingProfile of [undefined,"method-2"])assert.equal(explain({...point,moonsightingProfile}).details.fajr.precedingNightMinutes,undefined);
 for(const lang of [false,true]){
  const {get,select,point:set}=calculator("",lang);
  set(point.date,point.latitude,point.longitude,point.timezone);
  select("moonsighting-white-standard");
  assert.match(get("warning").textContent,lang?/62 dk/:/62 min/);
 }
});
test("Four new calendar predictions and retained dates agree with all published controls",()=>{
 assert.equal(report.rows.length,40);
 for(const [index,r] of report.rows.entries()){
  assert.equal(r.worse.length+r.missing,0);
  assert.deepEqual(r.loss,[0,0,0,0]);
  assert.equal(r.solar[1],r.changed);
  const a=first.rows[index];
  assert.deepEqual([r.sha256,r.previous],[a.sha256,a.previous]);
  if(!r.holdout)continue;
  const h=createHash("sha256"),previous=createHash("sha256");
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   const {latitude,longitude,timezone,madhab}=r;
   const q={latitude,longitude,timezone,date,madhab,method:"moonsighting",moonsightingProfile:r.profile};
   const {events,details}=explain(q);
   const e=beforeLocalMorning(q,events);
   if(details.fajr.precedingNightMinutes)assert.ok(e.sunrise.utcMinute-e.fajr.utcMinute>=5);
   h.update(JSON.stringify(e));
   // Reconstruct the one prior Pajala Isha to verify every other minute
   // against the original full-year fingerprint.
   if(r.id==="39R3H"&&date==="2025-05-30"){
    assert.equal(e.isha.time,"00:14");
    previous.update(JSON.stringify({...e,isha:{...e.isha,time:"02:37",utcMinute:e.isha.utcMinute+143}}));
   }else previous.update(JSON.stringify(e));
  }
  const horizon=horizons.rows.find(x=>x.sha256===r.sha256&&x.profile===r.profile);
  assert.equal(horizon.previous,r.digest);
  const revision108=transitions.rows.find(x=>x.sha256===horizon.sha256&&x.profile===horizon.profile);
  assert.equal(revision108.previous,horizon.digest);
  assert.equal(previous.digest("hex"),revision108.digest);
  const local=localEvenings.find(x=>x.sha256===r.sha256&&x.madhab===r.madhab);
  assert.equal(h.digest("hex"),local.digest);
 }
 const rows=report.rows.filter(r=>r.madhab==="standard"&&(r.option===0||r.holdout));
 assert.equal(rows.length,12);
 assert.deepEqual(["available","changed"].map(k=>rows.reduce((n,r)=>n+r[k],0)),[3583,333]);
 assert.deepEqual(["base","now"].map(k=>rows.reduce((n,r)=>n+r[k][3],0)),[3238,3298]);
 assert.equal(control.rows.length,21);
 assert.ok(control.rows.every(r=>!r.worse.length&&!r.loss.some(Boolean)));
});
test("Polar sweep discloses every unresolved large displacement",()=>{
 assert.equal(boundary.rows.length,29);
 assert.equal(boundary.rows.reduce((n,r)=>n+r.changed,0),3268);
 assert.ok(boundary.rows.every(r=>!r.missing.length&&!r.over1.length));
 assert.equal(nights.length,72);
 assert.ok(nights.every(r=>r.prior==="local_prayer_night_collision"));
 assert.equal(nights.filter(r=>r.current==="ok").length,66);
});
