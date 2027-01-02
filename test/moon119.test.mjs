import {beforeLocalMorning} from "./moon-history.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,calculateCheckedOvernightEvents as checked,explainPrayerEvents as explain} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import rows from "../site/calendar/review/moon119.json" with {type:"json"};
import sweep from "../site/calendar/review/moon119-sweep.json" with {type:"json"};
const kemi={method:"moonsighting",latitude:65.745001,longitude:24.580835,timezone:"Europe/Helsinki",date:"2027-06-17"};
test("Six additional polar calendars confirm smaller Isha errors under both shadow choices",()=>{
 assert.equal(rows.length,120);
 for(const madhab of ["standard","hanafi"]){
  const group=rows.filter(r=>r.madhab===madhab);
  const changes=group.flatMap(r=>r.changes);
  assert.equal(changes.length,9);
  assert.equal(group.filter(r=>r.pin).flatMap(r=>r.changes).length,6);
  assert.equal(changes.filter(c=>c.after<=3).length,5);
  assert.ok(changes.every(c=>c.before>3&&c.after!==null&&c.after<=6&&c.key==="isha"));
  for(const r of group.filter(r=>r.pin)){
   const h=createHash("sha256");
   const {latitude,longitude,timezone}=r;
   const moonsightingProfile=madhab==="hanafi"?"method-"+r.option:r.option?"white-standard":"general-standard";
   for(let i=1;i<=r.days;i++){
    const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
    const sample={latitude,longitude,timezone,date,method:"moonsighting",madhab,moonsightingProfile};
   h.update(JSON.stringify(beforeLocalMorning(sample,calc(sample))));
   }
   assert.equal(h.digest("hex"),r.digest);
   if(madhab==="standard")assert.equal(r.pin,r.digest);
  }
 }
});
test("A substituted morning can be after physical sunrise even with a valid daily order",()=>{
 const q={...kemi,date:"2027-06-19",moonsightingProfile:"general-standard"};
 const {events:e,details:d}=explain(q);
 assert.ok(d.sunrise.polarSubstitution);
 assert.ok(e.fajr.utcMinute>=d.fajr.localSunriseUtcMinute);
 assert.ok(e.fajr.utcMinute<e.sunrise.utcMinute);
 assert.equal(explain({...q,date:"2027-06-17"}).details.fajr.localSunriseUtcMinute,undefined);
 for(const lang of [false,true]){
  const {get,select,point}=calculator("",lang);
  point(q.date,q.latitude,q.longitude,q.timezone);
  select("moonsighting-white-standard");
  assert.match(get("warning").textContent,lang?/yerel güneş doğuşuna/:/passes local sunrise/);
 }
});
test("The last local Isha precedes both the physical sunrise and proxy reminder",()=>{
 for(const r of sweep){
  if(r.points===8490||["default","method-2"].includes(r.profile)){
   assert.equal(r.changes.length,0);
   continue;
  }
  assert.equal(r.remaining,738);
  assert.equal(r.collisions-r.remaining,r.changes.length);
  assert.ok(r.changes.every(c=>c.gap>0&&c.untilRise>=17&&Math.abs(c.error)<=1));
 }
 const q={latitude:69.683661,longitude:18.993122,timezone:"Europe/Oslo",method:"moonsighting",moonsightingProfile:"general-standard",date:"2027-05-17"};
 const p=rows.find(r=>r.id==="SYTL9"&&r.year===2027&&r.pin);
 const input={...q,latitude:p.latitude,longitude:p.longitude};
 const a=explain(input),b=explain({...input,date:"2027-05-18"});
 assert.equal(a.details.isha.minimumTwilightMinutes,5);
 assert.equal(a.events.isha.time,"00:30");
 assert.ok(b.details.sunrise.restoredLocalSunrise);
 assert.ok(a.events.isha.utcMinute<b.events.sunrise.utcMinute);
 assert.ok(a.events.isha.utcMinute<b.events.imsak.utcMinute);
});
