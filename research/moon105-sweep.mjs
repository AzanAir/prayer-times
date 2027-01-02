import {readFileSync as read} from "node:fs";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {calculatePrayerEvents as after} from "../test-data/private/swarm/moon106/before/index.js";
const {calculatePrayerEvents:before}=await import(pathToFileURL(process.argv[2]??"test-data/private/swarm/moon105/before/dist/index.js"));
const sites=JSON.parse(read("../location-catalog/locations.json"));
assert.equal(sites.length,8490);
for(const polar of [true,false]){
 const points=sites.filter(s=>!polar||Math.abs(s.latitude)>=65);
 const dates=polar?Array.from({length:1826},(_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10)):["2027-03-20","2027-06-21","2027-09-23","2027-12-22"];
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"],[undefined,"standard"],["method-2","standard"]]){
  let changed=0,overlap=0,fresh=0,peak=0;
  for(const s of points){
   let last=null;
   for(const date of dates){
    const input={...s,date,method:"moonsighting",madhab,moonsightingProfile};
    const a=before(input),b=after(input);
    const moved=a.fajr.utcMinute!==b.fajr.utcMinute;
    if(moved){
     assert.ok(moonsightingProfile&&moonsightingProfile!=="method-2"&&s.latitude>60);
     assert.deepEqual({...a,imsak:b.imsak,fajr:b.fajr},b);
     assert.ok(a.fajr.estimated&&b.fajr.estimated&&!a.sunrise.estimated);
     peak=Math.max(peak,Math.abs(b.fajr.utcMinute-a.fajr.utcMinute));
     assert.equal(b.imsak.utcMinute,b.fajr.utcMinute-10);
     assert.ok(b.fajr.utcMinute<b.sunrise.utcMinute&&b.maghrib.utcMinute<b.isha.utcMinute);
     changed++;
    }else assert.deepEqual(a,b);
    if(polar&&last&&(moved||last.moved)&&last.isha>=b.fajr.utcMinute){overlap++;fresh+=+(last.isha<a.fajr.utcMinute)}
    last={moved,isha:b.isha.utcMinute};
   }
  }
  console.log(points.length,dates.length,moonsightingProfile??"default",changed,overlap,fresh,peak);
  assert.equal(fresh,0);
 }
}
