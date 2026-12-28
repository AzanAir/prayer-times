// Public printed adhan clocks only, not congregational prayer times.
// https://icocnj.org/prayer-times/calendar?month=12&year=2026
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { calculatePrayerEvents,calculateOceanCountyTimetableTrial } from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0]);
import {oceanYear} from "./isna-schedules.mjs";
const readYear=year=>oceanYear(process.argv[2],year);
const {clocks,digest}=readYear(2026);
assert.equal(digest,"e5e06767927d5eb09e727c26267420243d82080ad0a5760b6e31dd701dc127cd");
function study(latitude,longitude,rows=clocks) {
 const events=empty(),mirror=[0,0,0],midnightAsr=[0,0,0],noonAsr=[0,0,0],months=Array.from({length:12},empty);
 let lost=0;
 for(const [date,fajr,dhuhr,asr,maghrib,isha] of rows){
   const times=calculatePrayerEvents({method:"isna",timezone:"America/New_York",latitude,longitude,date});
   const ref=[fajr,null,dhuhr,asr,maghrib,isha];
   function add(t,d){
     t[0]++;t[1]+=+(d===0);t[2]+=+(Math.abs(d)<=1);
   }
   for(const [i,k] of keys.entries()){
     if(ref[i]===null)continue;
     const event=times[k];
     assert.equal(event.dayOffset,0);
     const d=parseInt(event.time)*60+Number(event.time.slice(-2))-ref[i];
     add(events[i],d);
     add(months[+date.slice(5,7)-1][i],d);
     if(i===3){
       // Sensitivity only. Fix declination throughout a day instead of
       // resolving the solar altitude at the afternoon crossing.
       const solar=new SolarTime(new Date(date),{latitude,longitude});
       const rad=Math.PI/180,phi=latitude*rad;
       const start=solar.solar.declination;
       const noon=start+(solar.nextSolar.declination-start)*solar.transit/24;
       for(const [sample,degrees] of [[midnightAsr,start],[noonAsr,noon]]){
         const delta=degrees*rad;
         const target=Math.atan(1/(1+Math.tan(phi-delta)));
         const minutes=4*Math.acos((Math.sin(target)-Math.sin(phi)*Math.sin(delta))/(Math.cos(phi)*Math.cos(delta)))/rad;
         const utc=Date.parse(date)/60000+Math.round(solar.transit*60+minutes);
         add(sample,d+utc-event.utcMinute);
       }
     }
     if(i===0){
       const solar=new SolarTime(new Date(date),{latitude,longitude});
       const delta=Math.ceil(60*(2*solar.transit-solar.hourAngle(-15,true)))+Date.parse(date)/60000-event.utcMinute;
       add(mirror,d+delta);
       lost+=+(Math.abs(d)<=1&&Math.abs(d+delta)>1);
     }
   }
 }
 return {latitude,longitude,events,months,mirror,midnightAsr,noonAsr,lost};
}
const kingston=readFileSync(process.argv[2]+"/isna.jsonl","utf8").trim().split("\n").map(line=>JSON.parse(line));
assert.equal(kingston.length,365);
const canada={changed:0,loss:0};
for(const {date,lat:latitude,lon:longitude,utc,diff} of kingston){
  const solar=new SolarTime(new Date(date),{latitude,longitude});
  const rad=Math.PI/180,phi=latitude*rad,delta=solar.solar.declination*rad;
  const target=Math.atan(1/(1+Math.tan(phi-delta)));
  const minutes=4*Math.acos((Math.sin(target)-Math.sin(phi)*Math.sin(delta))/(Math.cos(phi)*Math.cos(delta)))/rad;
  const shift=Math.round(solar.transit*60+minutes)-utc[3];
  canada.changed+=+(shift!==0);
  canada.loss+=+(Math.abs(diff[3])<=1&&Math.abs(diff[3]+shift)>1);
}
const result={canada,id:"isnaUS",days:clocks.length,digest,...study(40.03820,-74.24386),check:study(40.0381854,-74.2438393)};
console.log(result.events,result.mirror,result.lost,digest);
writeFileSync(new URL("../site/calendar/review/isna-us.json",import.meta.url),JSON.stringify(result)+"\n");

// Independently cross-check each crossing before judging the table fit.
// All calculations use UTC minutes relative to the same civil date.
const independent=new Map(readFileSync(process.argv[3],"utf8").trim().split("\n").map(l=>{
 const [city,date,dawn,asr]=l.split(",");
 return [city+date,[Number(dawn),Number(asr)]];
}));
assert.equal(independent.size,1460);
function compare(city,rows){
 const latitude=city==="NJ"?40.03820:44.28452,longitude=city==="NJ"?-74.24386:-76.54206;
 const timezone=city==="NJ"?"America/New_York":"America/Toronto";
 const results={};
 for(const [date,fajr,,asr] of rows){
  const first=Date.parse(date)/60000;
  const e=calculatePrayerEvents({method:"isna",timezone,latitude,longitude,date});
  const solar=new SolarTime(new Date(date),{latitude,longitude});
  const rad=Math.PI/180,phi=latitude*rad;
  const delta=solar.solar.declination*rad;
  const alt=Math.atan(1/(1+Math.tan(phi-delta)));
  const fixed=60*solar.transit+4*Math.acos((Math.sin(alt)-Math.sin(phi)*Math.sin(delta))/(Math.cos(phi)*Math.cos(delta)))/rad;
  const moving=solar.afternoon(1)*60;
  const bounded=Math.min(Math.floor(moving+1),Math.max(Math.ceil(moving-1),Math.round(fixed)));
  const [a,b]=independent.get(city+date);
  const local=(k)=>parseInt(e[k].time)*60+Number(e[k].time.slice(-2));
  function score(id,k,value,physical,reference){
   const t=results[id]??={events:[0,0,0],early:0,late:0,lost:0,exactLost:0};
   const before=local(k)-reference;
   const d=before+value-(e[k].utcMinute-first);
   assert.ok(Number.isInteger(d)&&Number.isFinite(physical));
   t.events[0]++;
   t.events[1]+=+(d===0);t.events[2]+=+(Math.abs(d)<=1);
   t.lost+=+(Math.abs(before)<=1&&Math.abs(d)>1);
   t.exactLost+=+(before===0&&d!==0);
   if(id==="limit55"){
    t.maxSeconds=Math.max(t.maxSeconds??0,Math.ceil(Math.abs(value-physical)*60));
    if(Math.abs(d)>1)(t.misses??=[]).push({date,d,seconds:Math.round((value-physical)*60)});
   }
   t.early+=+(value<physical-1);t.late+=+(value>physical+1);
  }
  score("fajr","fajr",e.fajr.utcMinute-first,a,fajr);
  score("asr","asr",e.asr.utcMinute-first,b,asr);
  score("midnight","asr",Math.round(fixed),b,asr);
  score("bounded","asr",bounded,b,asr);
  for(const seconds of [30,40,45,50,55]){
   const limit=seconds/60;
   const guarded=Math.min(Math.floor(moving+limit),Math.max(Math.ceil(moving-limit),Math.round(fixed)));
   if(city==="NJ"&&seconds===55){
    const trial=calculateOceanCountyTimetableTrial({date});
    assert.equal(trial.asr.utcMinute,first+guarded);
    assert.ok(Math.abs(trial.asr.utcMinute-e.asr.utcMinute)<=1);
    assert.equal(trial.asr.estimated,trial.asr.utcMinute!==e.asr.utcMinute);
    for(const k of Object.keys(e))if(k!=="asr")assert.deepEqual(trial[k],e[k]);
   }
   score("limit"+seconds,"asr",guarded,b,asr);
  }
  const defaultAsr=e.asr.utcMinute-first;
  const alternate=Math.min(Math.floor(moving+55/60),Math.max(Math.ceil(moving-55/60),Math.round(fixed)));
  score("protect","asr",Math.abs(Math.round(fixed)-defaultAsr)>=2?alternate:defaultAsr,b,asr);
  score("movingSun","asr",Math.round(60*solar.hourAngle(alt/rad,true)),b,asr);
 }
 return results;
}
const toronto=kingston.map(({date,utc,diff})=>{
 const e=calculatePrayerEvents({method:"isna",timezone:"America/Toronto",date,latitude:44.28452,longitude:-76.54206});
 const offset=parseInt(e.dhuhr.time)*60+Number(e.dhuhr.time.slice(-2))-utc[2];
 assert.ok([-240,-300].includes(offset));
 return [date,utc[0]-diff[0]+offset,null,utc[3]-diff[3]+offset];
});
const nj26=compare("NJ",clocks),on26=compare("ON",toronto);
const future=readYear(2027);
assert.equal(future.digest,"42c7dae6f5d13d21e7ced30958439bcfdb9c370d4eeb787dee00127bd242c9cb");
const nj27=compare("NJ",future.clocks);
const next=study(40.03820,-74.24386,future.clocks);
const second=study(40.0381854,-74.2438393,future.clocks);
const past=readYear(2025);
assert.equal(past.digest,"403e218d6f9f6105c26e7b0097c86d11c9df7f1bdac98eea6dd0ae8fa3db5267");
const nj25=compare("NJ",past.clocks);
const prior=study(40.03820,-74.24386,past.clocks);
const earlier=study(40.0381854,-74.2438393,past.clocks);
for(const [study,raw] of [[nj25,prior],[nj26,result],[nj27,next]]){
 assert.deepEqual(study.fajr.events,raw.events[0]);
 assert.deepEqual(study.asr.events,raw.events[3]);
 assert.deepEqual(study.midnight.events,raw.midnightAsr);
}
const cross={nj25,prior:prior.events,earlier:earlier.events,priorDigest:past.digest,nj26,on26,nj27,events:next.events,check:second.events,digest:future.digest};
console.log([nj25,nj26,nj27,on26].map(x=>x.protect));
writeFileSync(new URL("../site/calendar/review/isna-crossings.json",import.meta.url),JSON.stringify(cross)+"\n");
