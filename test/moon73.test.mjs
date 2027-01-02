import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,explainPrayerEvents} from "../dist/index.js";
import audit from "../site/calendar/review/moon73.json" with {type:"json"};
import sweep from "../site/calendar/review/polar73.json" with {type:"json"};
const hanafi={method:"moonsighting",madhab:"hanafi",moonsightingProfile:"red-hanafi"};
test("restoring polar Asr respects the selected shadow length and trace",()=>{
 const input={latitude:69.683661,longitude:18.975338,timezone:"Europe/Oslo",date:"2026-06-21",method:"moonsighting"};
 const h=explainPrayerEvents({...input,...hanafi});
 const s=explainPrayerEvents({...input,moonsightingProfile:"method-2"});
 assert.equal(h.events.asr.time,"19:30");
 assert.equal(s.events.asr.time,"17:58");
 assert.equal(s.details.asr.shadowLengths,1);
 assert.equal(h.details.asr.shadowLengths,2);
 assert.equal(h.events.asr.estimated,false);
 assert.equal(h.events.maghrib.estimated,true);
 for(const k of Object.keys(s.events))if(k!=="asr")assert.deepEqual(h.events[k],s.events[k]);
});
test("three full Arctic calendars keep all Asr rows including reversed pairs",()=>{
 assert.deepEqual(audit.rows.map(r=>[r.id,r.days,r.observed,r.changed,r.unordered,r.old[3],r.now[3]]),[
  ["9CKH9",365,365,31,20,314,345],["SYTL9",365,365,71,8,237,308],["MQ97H",365,365,129,4,121,250]
 ]);
 for(const r of audit.rows){
  const {latitude,longitude,timezone}=r;
  const results=Array.from({length:r.days},(_,i)=>{
   const date=new Date(Date.UTC(r.year,0,i+1)).toISOString().slice(0,10);
   const p={latitude,longitude,timezone,date,...hanafi};
   const events=calculatePrayerEvents(p);
   assert.ok(events.dhuhr.utcMinute<events.asr.utcMinute&&events.asr.utcMinute<events.maghrib.utcMinute);
   if(events.asr.estimated)assert.equal(explainPrayerEvents(p).details.asr.shadowLengths,2);
   return events.asr;
  });
  assert.equal(createHash("sha256").update(JSON.stringify(results)).digest("hex"),r.engine);
  assert.deepEqual(r.lost,[0,0,0,0]);
  assert.equal(r.changed,r.valid);
  assert.equal(r.jpl[1],r.changed);
  assert.equal(r.changedHits[2],r.changed);
  assert.equal(r.changedOld[3],0);
  assert.equal(r.misses.length,r.changed-r.changedHits[1]);
  assert.ok(r.misses.every(d=>d.x>3&&d.y===2&&!d.estimated));
 }
});
test("four-year catalog replay changes only the red Hanafi afternoon",()=>{
 assert.deepEqual(sweep.map(r=>[r.profile,r.locations,r.changes]),[["red-hanafi",26,4919],["method-2",0,0],["method-1",0,0],["default",0,0]]);
 for(const r of sweep){
  assert.equal(r.days,29*1461);
  assert.equal(r.before===r.after,r.changes===0);
 }
});
