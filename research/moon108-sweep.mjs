import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as after} from "../test-data/private/swarm/moon118/before/index.js";
import {calculatePrayerEvents as before} from "../test-data/private/swarm/moon108/before/index.js";
const sites=JSON.parse(read("../location-catalog/locations.json"));
const sky=JSON.parse(read("test-data/private/swarm/moon104/sweep.json"));
assert.equal(sites.length,8490);
const rows=[];
for(const polar of [true,false]){
 const points=sites.filter(s=>!polar||Math.abs(s.latitude)>=65);
 const dates=polar?Array.from({length:1826},(_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10)):["2027-03-20","2027-06-21","2027-09-23","2027-12-22"];
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"],[undefined,"standard"],["method-2","standard"]]){
  const row={sites:points.length,dates:dates.length,profile:moonsightingProfile??"default",changed:0,peak:0,solar:[0,0,0,0],overlap:0,issues:[]};
  for(const s of points){
   let last=null;
   for(const date of dates){
    const q={...s,date,method:"moonsighting",madhab,moonsightingProfile};
    const a=before(q),b=after(q);
    const moved=a.isha.estimated!==b.isha.estimated||a.fajr.estimated!==b.fajr.estimated;
    if(moved){
     assert.ok(moonsightingProfile&&moonsightingProfile!=="method-2"&&s.latitude>60);
     const dawn=a.fajr.estimated!==b.fajr.estimated;
     const key=dawn?"fajr":"isha";
     assert.ok(!b[key].estimated&&a[key].estimated&&a.sunrise.estimated&&a.maghrib.estimated);
     assert.deepEqual(dawn?{...a,fajr:b.fajr,imsak:b.imsak}:{...a,isha:b.isha},b);
     assert.equal(b.imsak.utcMinute,b.fajr.utcMinute-10);
     row.changed++;
     const target=sky[s.id][date]?.[dawn?0:1];
     const diff=target?Math.abs(target-b[key].utcMinute):null;
     if(diff===null||diff>1)row.issues.push([s.id,date,diff]);
     if(diff!==null)for(let k=0;k<4;k++)row.solar[k]+=+(diff<=k);
     row.peak=Math.max(row.peak,Math.abs(a[key].utcMinute-b[key].utcMinute));
    }else assert.deepEqual(a,b);
    if(polar&&last&&(moved||last.moved)&&last.isha>=b.imsak.utcMinute)row.overlap++;
    last={moved,isha:b.isha.utcMinute};
   }
  }
  console.log(row.sites,row.profile,row.changed,row.peak,row.solar,row.overlap,row.issues.length);
  assert.equal(row.overlap,0);
  rows.push(row);
 }
}
write("site/calendar/review/moon108-sweep.json",JSON.stringify(rows,null,2)+"\n");
