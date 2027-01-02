import {readFileSync as read,writeFileSync as write} from "node:fs";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {calculatePrayerEvents as after} from "../test-data/private/swarm/moon107/before/index.js";
const {calculatePrayerEvents:before}=await import(pathToFileURL(process.argv[2]??"test-data/private/swarm/moon106/before/index.js"));
const sites=JSON.parse(read("../location-catalog/locations.json"));
assert.equal(sites.length,8490);
const lines=[];
for(const polar of [true,false]){
 const points=sites.filter(s=>!polar||Math.abs(s.latitude)>=65);
 const dates=polar?Array.from({length:1826},(_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10)):["2027-03-20","2027-06-21","2027-09-23","2027-12-22"];
 for(const [moonsightingProfile,madhab] of [["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"],[undefined,"standard"],["method-2","standard"]]){
  let changed=0,overlap=0,fresh=0,peak=0;
  for(const s of points){

   for(const date of dates){
    const input={...s,date,method:"moonsighting",madhab,moonsightingProfile};
    const a=before(input),b=after(input);
    const moved=a.isha.utcMinute!==b.isha.utcMinute;
    if(moved){
     assert.ok(moonsightingProfile&&moonsightingProfile!=="method-2"&&s.latitude>60);
     assert.deepEqual({...a,isha:b.isha},b);
     assert.ok(b.isha.estimated&&!b.maghrib.estimated);
     const next=new Date(Date.parse(date)+86400000).toISOString().slice(0,10);
     const tomorrow=after({...input,date:next});
     assert.equal(b.isha.utcMinute-b.maghrib.utcMinute,2);
     peak=Math.max(peak,a.isha.utcMinute-b.isha.utcMinute);
     overlap+=+(b.isha.utcMinute>=tomorrow.fajr.utcMinute);
     fresh+=+(b.isha.utcMinute>=tomorrow.fajr.utcMinute&&a.isha.utcMinute<tomorrow.fajr.utcMinute);
     if(moonsightingProfile==="general-standard"&&polar)lines.push([s.id,date,moonsightingProfile,tomorrow.fajr.utcMinute-b.isha.utcMinute].join(" "));
     changed++;
    }else assert.deepEqual(a,b);
   }
  }
  console.log(points.length,dates.length,moonsightingProfile??"default",changed,overlap,fresh,peak);
  assert.equal(fresh,0);
  assert.equal(overlap,0);
  assert.equal(changed,polar&&moonsightingProfile&&moonsightingProfile!=="method-2"?16:0);
 }
}
write("test-data/private/swarm/moon106/scan.txt",lines.join("\n")+"\n");
