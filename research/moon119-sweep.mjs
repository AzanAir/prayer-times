import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as after} from "../test-data/private/swarm/moon120/before/index.js";
import {calculatePrayerEvents as before} from "../test-data/private/swarm/moon119/before/index.js";
const sites=JSON.parse(read("../location-catalog/locations.json"));
const sky=JSON.parse(read("test-data/private/swarm/moon105/sweep.json"));
assert.equal(sites.length,8490);
const rows=[];
for(const polar of [true,false]){
 const points=sites.filter(s=>!polar||Math.abs(s.latitude)>=65);
 const dates=polar?Array.from({length:1826},(_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10)):["2027-03-20","2027-06-21","2027-09-23","2027-12-22"];
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"],[undefined,"standard"],["method-2","standard"]]){
  const changes=[];
  let collisions=0,remaining=0;
  for(const s of points){
   let last;
   for(const date of dates){
    const q={...s,date,method:"moonsighting",madhab,moonsightingProfile};
    const a=before(q),b=after(q);
    if(polar&&last){
     collisions+=+(last.a>=a.fajr.utcMinute);
     remaining+=+(last.b>=b.fajr.utcMinute);
     assert.ok(last.b<b.fajr.utcMinute||last.a>=a.fajr.utcMinute);
    }
    last={a:a.isha.utcMinute,b:b.isha.utcMinute};
    if(last.a!==last.b){
     const next=new Date(Date.parse(date)+86400000).toISOString().slice(0,10);
     const dawn=after({...q,date:next});
     const [set,rise]=sky[s.id][next];
     const error=last.b-set-5,untilRise=rise-last.b;
     const gap=dawn.imsak.utcMinute-last.b;
     assert.ok(polar&&dawn.sunrise.estimated&&last.a>=dawn.fajr.utcMinute);
     assert.ok(b.isha.estimated&&!b.maghrib.estimated&&gap>0&&untilRise>0&&Math.abs(error)<=1);
     changes.push({id:s.id,date,error,untilRise,gap,proxyFajrAfterRise:dawn.fajr.utcMinute-rise});
     a.isha=b.isha;
    }
    assert.deepEqual(a,b);
   }
  }
  rows.push({points:points.length,dates:dates.length,profile:moonsightingProfile??"default",changes,...(polar?{collisions,remaining}:{})});
  console.log(points.length,moonsightingProfile,changes.length,collisions,remaining);
 }
}
write("site/calendar/review/moon119-sweep.json",JSON.stringify(rows)+"\n");
