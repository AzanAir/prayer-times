import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {calculatePrayerEvents as after} from "../dist/index.js";
const {calculatePrayerEvents:before}=await import(pathToFileURL(process.argv[2]));
const sites=JSON.parse(readFileSync("../location-catalog/locations.json"));
assert.equal(sites.length,8490);
const profiles=process.argv.includes("--white")
 ? [["white-standard","standard"],["method-1","hanafi"],["general-standard","standard"],["method-0","hanafi"],[undefined,"standard"]]
 : [["general-standard","standard"],["method-0","hanafi"],[undefined,"standard"]];
for(const polar of [true,false]){
 const points=sites.filter(s=>!polar||Math.abs(s.latitude)>=65);
 const dates=polar?Array.from({length:1826},(_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10)):["2027-03-20","2027-06-21","2027-09-23","2027-12-22"];
 for(const [moonsightingProfile,madhab] of profiles){
  let changed=0;
  for(const s of points)for(const date of dates){
   const input={...s,date,method:"moonsighting",madhab,moonsightingProfile};
   const a=before(input),b=after(input);
   assert.deepEqual({...b,asr:a.asr},a);
   if(a.asr.utcMinute===b.asr.utcMinute){assert.deepEqual(a.asr,b.asr);continue;}
   assert.ok(moonsightingProfile&&a.asr.estimated&&!b.asr.estimated);
   assert.ok(Math.abs(a.asr.utcMinute-b.asr.utcMinute)>1);
   assert.ok(b.dhuhr.utcMinute<b.asr.utcMinute&&b.asr.utcMinute<b.maghrib.utcMinute);
   changed++;
  }
  if(process.argv.includes("--white")&&!["white-standard","method-1"].includes(moonsightingProfile))assert.equal(changed,0);
  console.log(points.length,dates.length,moonsightingProfile??"default",changed);
 }
}
