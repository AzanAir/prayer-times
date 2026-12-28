// Fixed local-clock decisions from published transition dates, never an offset search.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {readCalendar,minute} from "./moonsighting-calendar.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
const path=name=>new URL("../site/calendar/"+name+".json",import.meta.url);
const read=file=>JSON.parse(readFileSync(file));
const controls=read(process.argv[4]);
const au=read(path("moonsighting-sydney"));
const nz=read(path("review/moonsighting-world")).find(r=>r.id==="6Y6XR");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>({}));
const counts=hist=>hist.map(h=>[0,1,2,3].map(n=>Object.entries(h).reduce((a,[d,c])=>a+(Math.abs(d)<=n?c:0),0)));
function study(point,year,file,digest,transitions){
 const {latitude,longitude,timezone}=point;
 const {days,sha256}=readCalendar(process.argv[2],point,year,2,file);
 assert.equal(sha256,digest);
 const raw={baseline:empty(),profile:empty()},verified={baseline:empty(),profile:empty()},decisions=[];
 const peaks=[0,0,0];
 for(const {date,clocks} of days){
  const [offset,...solar]=controls[timezone][date];
  const next=new Date(Date.parse(date)+86400e3).toISOString().slice(0,10);
  const shift=transitions[next]??0;
  if(controls[timezone][next])assert.equal(offset-controls[timezone][next][0],shift);
  const error=[1,2,4].map((k,i)=>clocks[k]+shift-solar[i]);
  error.forEach((v,i)=>{peaks[i]=Math.max(peaks[i],Math.abs(v));assert.ok(Math.abs(v)<=1,date+" "+i+" "+v)});
  for(const mode of ["baseline","profile"]){
   const events=calculatePrayerEvents({latitude,longitude,timezone,date,method:"moonsighting",moonsightingProfile:mode==="profile"?"method-2":undefined});
   const deltas=keys.map((key,i)=>{
    const event=events[key];
    const civil=minute(event.time)+event.dayOffset*1440;
    assert.equal(civil-event.utcMinute+Date.parse(date)/60000,offset);
    const delta=civil-clocks[i];
    for(const [hist,d] of [[raw,delta],[verified,delta-shift]]){
     const h=hist[mode][i];
     h[d]=(h[d]??0)+1;
    }
    return delta;
   });
   if(shift&&mode==="profile"){
    assert.ok(deltas.every(v=>Math.abs(v-shift)<=1));
    decisions.push({date,next,offset,shift,deltas});
   }
  }
 }
 assert.equal(decisions.length,2);
 if(year===2026){
  assert.deepEqual(raw.baseline,au.default);
  assert.deepEqual(raw.profile,au["method-2"]);
 }else{
  assert.deepEqual(counts(raw.baseline),nz.baseline);
  assert.deepEqual(counts(raw.profile),nz.profile);
 }
 return {year,timezone,latitude,longitude,sha256,decisions,peakSeconds:peaks.map(v=>Math.ceil(v*60)),raw,verified};
}
const results={
 sydney:study(au,2026,process.argv[3],"60b879897915fcbcf59eee92e0907d6a8ea0a79ca57aa6b0b358c0bd6cd4dd06",{"2026-04-05":60,"2026-10-04":-60}),
 auckland:study(nz,2027,undefined,nz.sha256,{"2027-04-04":60,"2027-09-26":-60})
};
for(const r of Object.values(results))console.log(r.timezone,r.peakSeconds,counts(r.verified.baseline),counts(r.verified.profile));
writeFileSync(path("review/moonsighting-clocks"),JSON.stringify(results)+"\n");
