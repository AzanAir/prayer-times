import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,calculateCheckedOvernightEvents as checked} from "../dist/index.js";
import sweep from "../site/calendar/review/moon121-sweep.json" with {type:"json"};
import rows from "../site/calendar/review/moon121.json" with {type:"json"};
test("The short-night check uses one reminder only when it collides with the preceding Isha",()=>{
 assert.equal(sweep.rows.length,144);
 for(const r of sweep.rows){
  const point=rows.find(p=>p.id===r.id);
  assert.ok(point);
  const {latitude,longitude,timezone}=point;
  const {date,moonsightingProfile}=r;
  const q={latitude,longitude,timezone,date,moonsightingProfile,method:"moonsighting",madhab:moonsightingProfile.startsWith("method-")?"hanafi":"standard"};
  if(r.night<=10){
   assert.throws(()=>checked(q,false),/local_prayer_night_collision/);
   continue;
  }
  const prev={...q,date:new Date(Date.parse(date)-86400000).toISOString().slice(0,10)};
  const a=checked(prev,false).events;
  const {events:b,imsakAtFajr}=checked(q,false);
  assert.equal(imsakAtFajr,r.night<=20);
  assert.equal(a.isha.utcMinute-a.maghrib.utcMinute,2);
  assert.equal(b.sunrise.utcMinute-b.fajr.utcMinute,5);
  assert.equal(b.fajr.utcMinute-a.isha.utcMinute,r.night-10);
  assert.equal(b.fajr.utcMinute-b.imsak.utcMinute,imsakAtFajr?0:10);
  assert.ok(b.imsak.utcMinute>a.isha.utcMinute&&!b.sunrise.estimated&&b.fajr.estimated&&a.isha.estimated);
 }
});
test("Four frozen calendars preserve the rejection and time counts",()=>{
 assert.equal(rows.length,70);
 assert.equal(rows.filter(r=>r.pin).length,4);
 for(const r of rows.filter(r=>r.pin)){
  const h=createHash("sha256");
  const {latitude,longitude,timezone}=r;
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   const q={latitude,longitude,timezone,date,method:"moonsighting",madhab:"standard",moonsightingProfile:r.option?"white-standard":"general-standard"};
   try{h.update(JSON.stringify(checked(q,false)))}catch(e){assert.equal(e.message,"local_prayer_night_collision");h.update("null")}
  }
  assert.equal(h.digest("hex"),r.pin);
 }
 const changes=rows.flatMap(r=>r.changes);
 const shifts=changes.filter(c=>c.type==="shift").flatMap(c=>Object.values(c.clocks)).filter(([x])=>x!==null);
 assert.equal(shifts.length,38);
 assert.ok(shifts.every(([x,y])=>x>3&&y!==null&&y<x));
 assert.equal(shifts.filter(([,y])=>y<=3).length,7);
 assert.equal(changes.filter(c=>c.type==="recovered").length,17);
 assert.equal(changes.filter(c=>c.type==="rejected").length,2);
 for(const [id,date,noon] of [["DM5WD","2026-06-19","13:28"],["WRPXG","2028-06-15","13:29"]]){
  const {latitude,longitude,timezone}=rows.find(r=>r.id===id);
  const q={latitude,longitude,timezone,date,method:"moonsighting",moonsightingProfile:"general-standard"};
  assert.throws(()=>checked(q,false),/local_prayer_night_collision/);
  assert.equal(calc(q).dhuhr.time,noon);
 }
});
test("The five-year check distinguishes missing daily schedules from night collisions",()=>{
 assert.deepEqual(sweep.scans.map(r=>[r.points,r.dates,r.oldRejected,r.newRejected]),[[29,1826,63,52],[29,1826,99,72],[8490,4,0,0]]);
 for(const scan of sweep.scans){
  assert.equal(scan.unresolved[0],scan.unresolved[1]);
  for(const c of scan.changes.filter(c=>c.solar))assert.ok(c.solar.every(n=>Math.abs(n)<=2)&&c.gap>0);
 }
});
