import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,calculateCheckedOvernightEvents as checked,explainPrayerEvents as explain} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import rows from "../site/calendar/review/moon118.json" with {type:"json"};
import sweep from "../site/calendar/review/moon118-sweep.json" with {type:"json"};
const kemi={method:"moonsighting",latitude:65.745001,longitude:24.580835,timezone:"Europe/Helsinki",date:"2027-06-17"};
test("Kemi keeps the reminder inside a local 24-minute night for both twilight and shadow choices",()=>{
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"]]){
  const q={...kemi,moonsightingProfile,madhab},next={...q,date:"2027-06-18"};
  const a=explain(q),b=explain(next);
  const clocks=[a.events.maghrib,a.events.isha,b.events.imsak,b.events.fajr,b.events.sunrise];
  assert.deepEqual(clocks.map(e=>e.time),["01:14","01:16","01:20","01:30","01:35"]);
  assert.deepEqual(clocks.map(e=>e.dayOffset),[1,1,0,0,0]);
  assert.ok(clocks.every((e,i)=>!i||e.utcMinute>clocks[i-1].utcMinute));
  assert.equal(checked(next,false).imsakAtFajr,false);
  for(const [r,k] of [[a,"isha"],[b,"fajr"],[b,"imsak"]]){
   const d=r.details[k];
   assert.ok(r.events[k].estimated&&!d.polarSubstitution);
   assert.equal(d.minimumTwilightMinutes,5);
   assert.equal(d.baseUtcMs+d.adjustmentMinutes*60000+d.roundingMs,r.events[k].utcMinute*60000);
  }
  assert.equal(a.details.isha.followingNightMinutes,24);
  assert.equal(b.details.fajr.precedingNightMinutes,24);
  assert.equal(b.details.isha.minimumTwilightMinutes,undefined);
  for(const patch of [{highLatitude:"half"},{highLatitude:"seventh"},{polar:"nearest-day"}]){
   assert.equal(explain({...q,...patch}).details.isha.minimumTwilightMinutes,undefined);
   assert.equal(explain({...next,...patch}).details.fajr.minimumTwilightMinutes,undefined);
  }
 }
 for(const lang of [false,true]){
  const {get,select,point}=calculator("",lang);
  point(kemi.date,kemi.latitude,kemi.longitude,kemi.timezone);
  select("moonsighting-white-standard");
  assert.match(get("warning").textContent,lang?/beş dakikadan kısa/:/under five minutes/);
 }
});
test("Four new calendar predictions and both shadow choices preserve every previous match",()=>{
 assert.equal(rows.length,108);
 for(const madhab of ["standard","hanafi"]){
  const group=rows.filter(r=>r.madhab===madhab);
  const changes=group.flatMap(r=>r.changes);
  assert.equal(changes.length,38);
  assert.equal(group.filter(r=>r.pin).flatMap(r=>r.changes).length,10);
  assert.equal(changes.filter(c=>c.after<=1).length,20);
  assert.ok(changes.every(c=>c.before>3&&c.after!==null&&c.after<=3));
  for(const r of group.filter(r=>r.pin)){
   const h=createHash("sha256");
   const {latitude,longitude,timezone}=r;
   const moonsightingProfile=madhab==="hanafi"?"method-"+r.option:r.option?"white-standard":"general-standard";
   for(let i=1;i<=r.days;i++){
    const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
    h.update(JSON.stringify(calc({latitude,longitude,timezone,date,method:"moonsighting",madhab,moonsightingProfile})));
   }
   assert.equal(h.digest("hex"),r.digest);
   if(madhab==="standard")assert.equal(r.pin,r.digest);
  }
 }
});
test("All changed nights preserve order and agree with independent horizon calculations",()=>{
 assert.equal(sweep.length,12);
 for(const r of sweep){
  const active=r.points===29&&r.profile!=="default"&&r.profile!=="method-2";
  assert.equal(r.changes.length,active?38:0);
  assert.equal(r.dates,r.points===8490?4:1826);
  assert.ok(r.changes.every(c=>c.error!==null&&Math.abs(c.error)<=1&&c.gap>0));
 }
});
