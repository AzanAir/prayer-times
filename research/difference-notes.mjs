// Aggregate signed gaps only. Recompute the engine output before accepting any archive row.
// The Diyanet method table covers TR + DE. World clock revisions are a separate cohort.
import assert from "node:assert/strict";
import {createInterface} from "node:readline";
import {createReadStream,readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {calculateDiyanetEstimate,calculatePrayerEvents} from "../dist/index.js";
import {calendars} from "./calendar-sources.mjs";
const site=new URL("../site/calendar/",import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name+".json",site)));
const tolerance=read("review/tolerance").methods;
const adjusted=new Set(["verified-clocks","annual-clock-refresh"].flatMap(name=>read("review/"+name).sites.map(s=>s.id)));
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const notes={};
for(const method of Object.keys(calendars)){
 const sample=read(method);
 const counts=events.map(()=>[0,0,0,0,0]);
 const bins=events.map(()=>({}));
 const ranges=events.map(()=>({early:0,late:0,first:null,last:null,min:null,max:null,locations:new Set()}));
 const seen=new Set();
 const input=createInterface({input:createReadStream(join(process.argv[2],method+".jsonl")),crlfDelay:Infinity});
 for await(const line of input){
  const {id,date,country,diff,utc,lat,lon,tz}=JSON.parse(line);
  if(method==="diyanet"&&!["TR","DE"].includes(country))continue;
  if(method==="diyanet")assert.ok(!adjusted.has(id));
  assert.ok(!seen.has(id+"@"+date));
  seen.add(id+"@"+date);
  assert.ok(sample.start<=date&&date<=sample.end);
  assert.equal(diff.length,6);
  const p={date,latitude:lat,longitude:lon,timezone:tz};
  const calc=method==="diyanet"?calculateDiyanetEstimate({...p,countryCode:country,diyanetProfile:"world",polar:"seasonal"}):
   calculatePrayerEvents({...p,method,madhab:method==="karachi"?"hanafi":"standard",ramadanNight:false});
  assert.deepEqual(events.map(k=>calc[k].utcMinute-Date.parse(date)/60000),utc,method+" "+date+" "+id);
  for(const [i,v] of diff.entries()){
   if(v===null)continue;
   assert.ok(Number.isInteger(v)&&v>=-720&&v<720);
   bins[i][v]=(bins[i][v]??0)+1;
   counts[i][0]++;
   for(let n=0;n<=3;n++)counts[i][n+1]+=+(Math.abs(v)<=n);
   if(Math.abs(v)<=1)continue;
   const r=ranges[i];
   if(v<0)r.early++;else r.late++;
   if(!r.first||date<r.first)r.first=date;
   if(!r.last||date>r.last)r.last=date;
   r.min=Math.min(v,r.min??v);r.max=Math.max(v,r.max??v);
   r.locations.add(id);
  }
 }
 assert.deepEqual(counts,tolerance[method],method);
 if(method!=="diyanet")assert.deepEqual(bins,sample.hist,method);
 const values=ranges.map((r,i)=>{
  assert.equal(r.early+r.late,counts[i][0]-counts[i][2]);
  return {event:events[i],observed:counts[i][0],...r,locations:r.locations.size,
   only:r.locations.size===1?[...r.locations][0]:null};
 });
 notes[method]={days:seen.size,events:values};
 console.log(method,seen.size,values.reduce((s,v)=>s+v.early+v.late,0));
}
writeFileSync(new URL("review/difference-notes.json",site),JSON.stringify(notes,null,2)+"\n");
