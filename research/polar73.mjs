// Run --before with the old build, then again with the fixed build.
import fs from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
// This is the historical red-only experiment. Later white-profile fixes alter its control.
const {calculatePrayerEvents:calc}=await import(process.env.POLAR73_ENGINE?pathToFileURL(process.env.POLAR73_ENGINE):"../dist/index.js");
const dir="test-data/private/swarm/moon73/";
const sites=JSON.parse(fs.readFileSync("../location-catalog/locations.json")).filter(r=>Math.abs(r.latitude)>=65);
const hash=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const before=process.argv.includes("--before");
const profiles=[["red-hanafi","hanafi"],["method-2","standard"],["method-1","hanafi"],[undefined,"hanafi"]];
const result=[];
for(const [moonsightingProfile,madhab] of profiles){
 const keep=[],asr=[],dates=[];
 for(const point of sites)for(let y=2025;y<=2028;y++)for(let day=Date.UTC(y,0,1);day<Date.UTC(y+1,0,1);day+=86400000){
  const date=new Date(day).toISOString().slice(0,10);
  const {asr:a,...rest}=calc({...point,date,method:"moonsighting",madhab,moonsightingProfile});
  assert.ok(a.utcMinute>rest.dhuhr.utcMinute&&a.utcMinute<rest.maghrib.utcMinute);
  dates.push([point.id,date]);
  keep.push(rest);asr.push(a);
 }
 const path=dir+(moonsightingProfile??"default")+".json";
 const data={other:hash(keep),dates:hash(dates),asr};
 if(before){fs.writeFileSync(path,JSON.stringify(data),{flag:"wx"});continue;}
 const old=JSON.parse(fs.readFileSync(path));
 assert.equal(old.dates,data.dates);
 assert.equal(old.other,data.other);
 const changes=dates.filter((_,i)=>JSON.stringify(asr[i])!==JSON.stringify(old.asr[i]));
 if(moonsightingProfile!=="red-hanafi")assert.equal(changes.length,0);
 result.push({profile:moonsightingProfile??"default",sites:sites.length,days:dates.length,other:data.other,dates:data.dates,before:hash(old.asr),after:hash(asr),changes:changes.length,locations:new Set(changes.map(r=>r[0])).size});
 console.log(result.at(-1));
}
if(!before)fs.writeFileSync("site/calendar/review/polar73.json",JSON.stringify(result)+"\n");
