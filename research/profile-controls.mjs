import assert from "node:assert/strict";
import {readFileSync as read, writeFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
import {readCalendar,minute} from "./moonsighting-calendar.mjs";
const folder=process.argv[2];
const data=file=>JSON.parse(read(folder+"/"+file+".json"));
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sources=data("moon7/sources");
const moon=sources.map(({id,latitude,longitude,timezone,year,m,sha256,url})=>{
 const sample=readCalendar(folder+"/moon7",{id,latitude,longitude,timezone},year,m);
 assert.equal(sha256,sample.sha256);
 assert.equal(sample.days.length,365);
 const counts=()=>events.map(()=>[0,0,0,0]);
 const rows=[counts(),counts(),counts(),counts()];
 const losses=[0,0,0,0];
 for(const {date,clocks} of sample.days){
  const day=[undefined,0,1,2].map(profile=>{
   const schedule=calculatePrayerEvents({latitude,longitude,timezone,date,method:"moonsighting",
    madhab:(profile??m)===2?"standard":"hanafi",moonsightingProfile:profile===undefined?undefined:"method-"+profile});
   return events.map((k,i)=>Math.abs(minute(schedule[k].time)+1440*schedule[k].dayOffset-clocks[i]));
  });
  for(const [j,gaps] of day.entries())for(const [i,d] of gaps.entries())for(let n=0;n<4;n++){
   rows[j][i][n]+=+(d<=n);
   if(j===m+1&&d>n&&day[0][i]<=n)losses[n]++;
  }
 }
 return {id,year,m,url,sha256,rows,losses};
});
assert.equal(new Set(moon.map(r=>r.id+r.year+r.m)).size,12);
const kedah=data("kedah7/report").map(({zone,year,stats})=>({
 zone,year,days:year===2024?366:365,events:events.map(k=>stats[k]?.modes.daily.hits??null)
}));
const independent=data("kedah7/corroborate");
assert.equal(independent.length,59);
assert.ok(independent.every(r=>r.samePoint));
const confirmed=independent.filter(r=>Math.abs(r.pyGap)>1).length;
const amman=data("amman7/report").filter(r=>r.suspect).map(r=>({date:r.date,page:r.page,delta:r.trialMinusUniversity}));
writeFileSync(new URL("../site/calendar/review/profile-controls.json",import.meta.url),JSON.stringify({moon,kedah,confirmed,amman})+"\n");
