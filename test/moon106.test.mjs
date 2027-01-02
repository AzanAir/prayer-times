import nights from "../site/calendar/review/moon105-nights.json" with {type:"json"};
import test from "node:test";
import assert from "node:assert/strict";
import {calculateCheckedOvernightEvents as checked,explainPrayerEvents as explain} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import report from "../site/calendar/review/moon106.json" with {type:"json"};
const kemi={method:"moonsighting",latitude:65.745001,longitude:24.580835,timezone:"Europe/Helsinki",date:"2027-06-16"};
test("Kemi: five minutes from sunset, two from Maghrib, with the correct day offset",()=>{
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"]]){
  const q={...kemi,moonsightingProfile,madhab};
  const {events:e,details:{isha:d}}=explain(q);
  assert.deepEqual([e.maghrib.time,e.isha.time,e.isha.dayOffset,e.isha.estimated],["01:08","01:10",1,true]);
  assert.equal(d.followingNightMinutes,34);
  assert.equal(d.baseUtcMs+d.roundingMs,e.isha.utcMinute*60000);
  assert.equal(checked(q,false).events.isha.utcMinute,e.isha.utcMinute);
  const dawn=checked({...q,date:"2027-06-17"},false);
  assert.equal(dawn.events.fajr.utcMinute-e.isha.utcMinute,24);
  assert.equal(dawn.imsakAtFajr,false);
  for(const patch of [{highLatitude:"half"},{highLatitude:"seventh"},{polar:"nearest-day"}]){
   const b=explain({...q,...patch});
   assert.equal(b.details.isha.followingNightMinutes,undefined);
   assert.ok(b.events.isha.utcMinute>dawn.events.sunrise.utcMinute);
  }
 }
 for(const moonsightingProfile of [undefined,"method-2"])assert.equal(explain({...kemi,moonsightingProfile}).details.isha.followingNightMinutes,undefined);
 for(const lang of [false,true]){
  const {get,select,point}=calculator("",lang);
  point(kemi.date,kemi.latitude,kemi.longitude,kemi.timezone);
  select("moonsighting-white-standard");
  assert.match(get("warning").textContent,lang?/akşamdan iki dakika/:/two after Maghrib/);
 }
});
test("Every changed evening keeps the overnight order and improves on the prior Isha",()=>{
 assert.equal(report.rows.length,42);
 const changed=report.rows.filter(r=>r.focus);
 assert.equal(changed.length,22);
 assert.equal(changed.filter(r=>r.option===1).length,6);
 for(const r of report.rows){
  assert.match(r.sha256,/^[a-f0-9]{64}$/);
  assert.equal(r.changes.length,r.focus?1:0);
  assert.ok(r.after.every((n,i)=>n>=r.before[i]&&n<=r.available));
  for(const x of r.changes){
   assert.ok(x.resolved&&x.fajrGap>0&&Math.abs(x.solar)<=1);
   assert.ok(x.after!==null&&Math.abs(x.after)<Math.abs(x.before));
   if(r.focus==="initial")assert.ok(Math.abs(x.after)<=1);
   const {latitude,longitude,timezone}=r;
   for(const [moonsightingProfile,madhab] of [[r.option?"white-standard":"general-standard","standard"],[r.option?"method-1":"method-0","hanafi"]]){
    const q={latitude,longitude,timezone,method:"moonsighting",moonsightingProfile,madhab,date:x.date};
    const {events:e,details:d}=explain(q);
    assert.equal(d.isha.followingNightMinutes,x.minutes);
    assert.equal(e.isha.utcMinute-e.maghrib.utcMinute,2);
    assert.ok(checked({...q,date:x.next},false).events.fajr.utcMinute>e.isha.utcMinute);
   }
  }
 }
});
test("The original 72 General collisions now pass the overnight check",()=>{
 assert.equal(nights.length,72);
 for(const {date,latitude,longitude,timezone} of nights){
  const q={date,latitude,longitude,timezone,method:"moonsighting",moonsightingProfile:"general-standard"};
  const a=checked(q,false);
  assert.ok(a.events.fajr.utcMinute<a.events.sunrise.utcMinute);
 }
});
