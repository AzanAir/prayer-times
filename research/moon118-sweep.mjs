import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as after} from "../test-data/private/swarm/moon119/before/index.js";
import {calculatePrayerEvents as before} from "../test-data/private/swarm/moon118/before/index.js";
const sites=JSON.parse(read("../location-catalog/locations.json"));
const sky=JSON.parse(read("test-data/private/swarm/moon105/sweep.json"));
assert.equal(sites.length,8490);
const rows=[];
for(const polar of [true,false]){
 const points=sites.filter(s=>!polar||Math.abs(s.latitude)>=65);
 const dates=polar?Array.from({length:1826},(_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10)):["2027-03-20","2027-06-21","2027-09-23","2027-12-22"];
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"],[undefined,"standard"],["method-2","standard"]]){
  const changes=[];
  for(const s of points)for(const date of dates){
   const q={...s,date,method:"moonsighting",madhab,moonsightingProfile};
   const a=before(q),b=after(q);
   const shift=n=>new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10);
   for(const key of ["isha","fajr"]){
    if(a[key].utcMinute===b[key].utcMinute)continue;
    assert.ok(moonsightingProfile&&moonsightingProfile!=="method-2"&&polar);
    const morning=key==="fajr",next=morning?date:shift(1);
    const evening=after({...q,date:morning?shift(-1):date});
    const dawn=after({...q,date:next});
    const [set,rise]=sky[s.id][next]??[];
    const error=b[key].utcMinute-(morning?rise-5:set+5);
    const gap=dawn.imsak.utcMinute-evening.isha.utcMinute;
    changes.push({id:s.id,date,key,error,gap});
    if(!(gap>0&&Math.abs(error)<=3))console.log("review",changes.at(-1));
    assert.ok(gap>0&&b[key].estimated&&!evening.maghrib.estimated&&!dawn.sunrise.estimated);
    a[key]=b[key];
    if(morning)a.imsak=b.imsak;
   }
   assert.deepEqual(a,b);
  }
  rows.push({points:points.length,dates:dates.length,profile:moonsightingProfile??"default",changes});
  console.log(points.length,moonsightingProfile,changes.length);
 }
}
write("site/calendar/review/moon118-sweep.json",JSON.stringify(rows)+"\n");
