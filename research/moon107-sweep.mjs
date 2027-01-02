import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as after} from "../test-data/private/swarm/moon108/before/index.js";
import {calculatePrayerEvents as before} from "../test-data/private/swarm/moon107/before/index.js";
const sites=JSON.parse(read("../location-catalog/locations.json"));
const sky=JSON.parse(read("test-data/private/swarm/moon107/solar.json"));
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
    const moved=a.sunrise.estimated!==b.sunrise.estimated;
    if(moved){
     assert.ok(moonsightingProfile&&moonsightingProfile!=="method-2"&&s.latitude>60);
     assert.equal(a.asr.utcMinute,b.asr.utcMinute);
     assert.equal(a.dhuhr.utcMinute,b.dhuhr.utcMinute);
     assert.ok(b.asr.estimated&&!b.maghrib.estimated&&!b.sunrise.estimated);
     row.changed++;
     const [rise,set]=sky[s.id][date];
     const diff=rise&&set?Math.max(Math.abs(rise-b.sunrise.utcMinute),Math.abs(set+3-b.maghrib.utcMinute)):null;
     if(diff===null||diff>1)row.issues.push([s.id,date,diff]);
     if(diff!==null)for(let k=0;k<4;k++)row.solar[k]+=+(diff<=k);
     row.peak=Math.max(row.peak,Math.abs(a.isha.utcMinute-b.isha.utcMinute));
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
write("site/calendar/review/moon107-sweep.json",JSON.stringify(rows,null,2)+"\n");
