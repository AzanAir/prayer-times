import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
import {londonTwilight} from "../dist/london.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/london54.json",import.meta.url)));
test("Somers Town covers 365 days and the London office repeats 31 dates",()=>{
 assert.ok(r.annual.every(k=>k[2]===365));
 assert.deepEqual(r.annual.map(k=>k[1]),[361,365,365,365,365,365,360]);
 assert.ok(r.loss.every(row=>row.every(x=>x===0)));
 assert.deepEqual(r.baseline.map(k=>k[3]),[0,365,0,365,365,302,0]);
 assert.equal(r.office[4],null);
 assert.equal(r.overlap[4],null);
 assert.equal(r.overlap.filter(Boolean).reduce((a,v)=>a+v[0],0),183);
 assert.equal(r.officeDifferences.length,3);
 assert.ok(r.overlap.filter(Boolean).every(k=>k[1]===31));
 assert.equal(r.misses.length,9);
 assert.ok(r.misses.every(v=>v.minutes===-2));
 assert.equal(r.weekdayConflict,"2025-09-30");
});
test("The 2025 and 2026 London schedules match the original solar and twilight rules",()=>{
 const hash=createHash("sha256");
 const minute=e=>parseInt(e.time)*60+Number(e.time.slice(-2));
 const clocks=e=>[e.fajr,e.sunrise,e.dhuhr,e.asr,e.maghrib,e.isha].map(minute);
 for(let i=1;i<=365;i++)for(const year of [2025,2026]){
  const date=new Date(Date.UTC(year,0,i)).toISOString().slice(0,10);
  const p={latitude:51.5073,longitude:-0.12755,timezone:"Europe/London",method:"mwl",date};
  const s=calculatePrayerEvents(p),h=calculatePrayerEvents({...p,madhab:"hanafi"});
  const {dawn,dusk}=londonTwilight(Date.parse(date));
  const rise=minute(s.sunrise)-3,set=minute(s.maghrib)+3;
  const trial=[rise-dawn,rise,minute(s.dhuhr)+5,minute(s.asr),minute(h.asr),set,set+dusk];
  if(year===2025)hash.update([date,...trial].join(",")+"\n");
  assert.deepEqual(clocks(calculateLondonTimetableTrial({date})),trial.filter((_,k)=>k!==4));
  assert.deepEqual(clocks(calculateLondonTimetableTrial({date,madhab:"hanafi"})),trial.filter((_,k)=>k!==3));
 }
 assert.equal(hash.digest("hex"),r.engine);
});
