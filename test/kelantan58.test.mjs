import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculateJakimHistoricalZone,calculateJakim2027Trial,calculatePrayerEvents} from "../dist/index.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/kelantan58.json",import.meta.url)));
test("Pos Dakoh station and village preserve the six separate denominators",()=>{
 assert.deepEqual(r.point,[4.95,101.5]);
 assert.deepEqual(r.village,[4+57/60+21.9/3600,101+30/60+19.4/3600]);
 assert.deepEqual(r.years.map(y=>y.year),[2022,2023,2024,2025,2026,2027]);
 assert.equal(r.years.reduce((s,y)=>s+y.days,0),2191);
 assert.deepEqual(r.years.flatMap(y=>y.nonChronological),["2022-01-02","2022-06-14","2022-10-14","2022-11-19"]);
 assert.deepEqual(r.keys.map((_,j)=>r.years.reduce((s,y)=>s+y.station[j][1],0)),[2189,2190,2190,2190,2190,2191]);
 assert.equal(r.years.reduce((s,y)=>s+y.villageLoss.reduce((a,b)=>a+b[0],0),0),192);
 for(const y of r.years){
  assert.equal(y.isha18[1],0);
  assert.deepEqual(y.station.map(a=>a[1]),y.village.map(a=>a[1]));
  assert.ok(y.villageLoss.every(a=>a[1]===0));
 }
 assert.deepEqual(r.imsak.map(s=>[s.published[0],s.trial[0],s.trial[1],s.otherZone[0],s.otherZone[1]]),[[29,28,29,0,4],[29,25,29,0,7]]);
});
test("Kelantan station replay still matches the audited 2022–27 predictions",()=>{
 const digest=createHash("sha256");
 const minutes=s=>parseInt(s)*60+Number(s.slice(-2));
 for(const {year,days} of r.years)for(let i=1;i<=days;i++){
  const date=new Date(Date.UTC(year,0,i)).toISOString().slice(0,10);
  const a=year===2027?calculateJakim2027Trial({date,area:r.zone}):calculateJakimHistoricalZone({zone:r.zone,date});
  const b=calculatePrayerEvents({date,latitude:r.village[0],longitude:r.village[1],method:"jakim",timezone:"Asia/Kuala_Lumpur",jakimRegion:"kelantan"});
  for(const key of r.keys)digest.update(minutes(a[key].time)+"/"+minutes(b[key].time)+"\n");
 }
 assert.equal(digest.digest("hex"),r.digest);
});
