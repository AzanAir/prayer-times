import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,calculateCheckedOvernightEvents as checked,explainPrayerEvents as explain} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import {beforeLocalMorning} from "./moon-history.mjs";
import rows from "../site/calendar/review/moon120.json" with {type:"json"};
import sweep from "../site/calendar/review/moon120-sweep.json" with {type:"json"};
import initial from "../site/calendar/review/moon119-dawn.json" with {type:"json"};
test("Local crossing, previous evening and reminder stay in order for General and white",()=>{
 const q={latitude:69.683661,longitude:18.993122,timezone:"Europe/Oslo",method:"moonsighting",date:"2027-05-18"};
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"]]){
  const input={...q,moonsightingProfile,madhab};
  const {events:e,details:d}=explain(input);
  const a=calc({...input,date:"2027-05-17"});
  assert.ok(a.isha.utcMinute<e.imsak.utcMinute);
  assert.deepEqual([e.imsak.time,e.fajr.time,e.sunrise.time],["00:40","00:50","00:55"]);
  assert.ok(!e.sunrise.estimated&&e.fajr.estimated&&e.maghrib.estimated);
  assert.equal(d.fajr.localSunriseUtcMinute,undefined);
  assert.equal(d.fajr.precedingNightMinutes,30);
  const b=checked(input,false).events;
  for(const key of ["imsak","fajr","sunrise"]){
   assert.deepEqual(b[key],e[key]);
   assert.ok(d[key].restoredLocalSunrise&&!d[key].polarSubstitution);
   assert.equal(d[key].baseUtcMs+d[key].roundingMs+60000*d[key].adjustmentMinutes,e[key].utcMinute*60000);
  }
  for(const patch of [{highLatitude:"half"},{highLatitude:"seventh"},{polar:"nearest-day"}])
   assert.equal(explain({...input,...patch}).details.sunrise.restoredLocalSunrise,undefined);
 }
 for(const lang of [false,true]){
  const {get,select,point}=calculator("",lang);
  point(q.date,q.latitude,q.longitude,q.timezone);
  select("moonsighting-white-standard");
  assert.match(get("warning").textContent,lang?/Doğuş yerel ufka/:/Sunrise uses the local horizon/);
 }
});
test("All changed annual forecasts preserve the prior clocks outside the morning",()=>{
 assert.equal(rows.length,132);
 for(const madhab of ["standard","hanafi"]){
  const group=rows.filter(r=>r.madhab===madhab);
  const changes=group.flatMap(r=>r.changes);
  assert.equal(changes.length,82);
  assert.equal(changes.filter(c=>c.after===null).length,8);
  assert.ok(changes.every(c=>c.after===null||c.before>3&&c.after<c.before));
  assert.equal(group.filter(r=>r.pin).length,6);
  for(const r of group.filter(r=>r.changes.length||r.pin)){
   const h=createHash("sha256"),older=createHash("sha256");
   const {latitude,longitude,timezone}=r;
   const moonsightingProfile=madhab==="hanafi"?"method-"+r.option:r.option?"white-standard":"general-standard";
   for(let i=1;i<=r.days;i++){
    const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
    const q={latitude,longitude,timezone,date,method:"moonsighting",madhab,moonsightingProfile};
    const e=calc(q);
    h.update(JSON.stringify(e));
    older.update(JSON.stringify(beforeLocalMorning(q,e)));
   }
   assert.equal(h.digest("hex"),r.digest);
   assert.equal(older.digest("hex"),r.previous);
   if(r.pin&&madhab==="standard")assert.equal(r.pin,r.digest);
  }
 }
});
test("Polar scan retains all night order checks and validates local sunrise and Fajr",()=>{
 assert.equal(sweep.length,12);
 const eligible=initial.filter(r=>r.night>20&&r.reminderGap>0&&r.candidate<0);
 assert.equal(eligible.length,94);
 for(const r of sweep){
  if(r.points===8490||["default","method-2"].includes(r.profile)){
   assert.equal(r.changes.length,0);
   continue;
  }
  assert.equal(r.remaining,r.collisions);
  const general=["general-standard","method-0"].includes(r.profile);
  assert.equal(r.changes.length,general?94:95);
  if(general)assert.deepEqual(r.changes.map(c=>c.id+c.date),eligible.map(c=>c.id+c.date));
  assert.ok(r.changes.every(c=>c.gap>0&&c.priorLate>0&&Math.abs(c.sunrise)<=1&&Math.abs(c.fajr)<=1));
 }
});
