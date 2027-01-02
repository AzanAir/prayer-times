import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as after,calculateCheckedOvernightEvents as checked} from "../dist/index.js";
import {calculatePrayerEvents as before} from "../test-data/private/swarm/moon120/before/index.js";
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
     collisions+=+(last>=a.fajr.utcMinute);
     remaining+=+(last>=b.fajr.utcMinute);
     assert.ok(last<b.fajr.utcMinute||last>=a.fajr.utcMinute);
    }
    if(a.sunrise.utcMinute!==b.sunrise.utcMinute){
     const [set,rise]=sky[s.id][date];
     assert.ok(polar&&set&&rise&&a.sunrise.estimated&&!b.sunrise.estimated&&b.fajr.estimated);
     assert.deepEqual({...a,imsak:b.imsak,fajr:b.fajr,sunrise:b.sunrise},b);
     const sunrise=b.sunrise.utcMinute-rise;
     const fajr=b.fajr.utcMinute-(rise-Math.max(5,Math.round((rise-set)/7)));
     const gap=b.imsak.utcMinute-last;
     assert.ok(a.fajr.utcMinute>=rise&&b.fajr.utcMinute<rise&&gap>0&&Math.abs(fajr)<=1&&Math.abs(sunrise)<=1);
     const verified=checked(q,false).events;
     for(const k of ["imsak","fajr","sunrise"])assert.deepEqual(verified[k],b[k]);
     changes.push({id:s.id,date,sunrise,fajr,gap,priorLate:a.fajr.utcMinute-rise});
    }else assert.deepEqual(a,b);
    last=b.isha.utcMinute;
   }
  }
  rows.push({points:points.length,dates:dates.length,profile:moonsightingProfile??"default",changes,...(polar?{collisions,remaining}:{})});
  console.log(points.length,moonsightingProfile,changes.length,collisions,remaining);
 }
}
write("site/calendar/review/moon120-sweep.json",JSON.stringify(rows)+"\n");
