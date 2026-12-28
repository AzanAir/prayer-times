import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateLisbonTimetableTrial} from "../dist/index.js";

const results=[],physical=[];
const fields=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>fields.map(()=>[0,0,0]);
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
for(const [year,hash] of [[2026,"230d92175e1d2e2c0ff563407416d4f366b08b8c9bb694f09625ba7757177bd3"],
 [2027,"1ad08973f889a07c0ba4e31d19e4b334aeaa62484b34e52e32c0b517e3a783b9"]]){
 const input=readFileSync(process.argv[year-2024],"utf8").replaceAll("\r","");
 assert.equal(createHash("sha256").update(input).digest("hex"),hash);
 const rows=input.trim().split("\n");
 assert.equal(rows.length,365);
 const sample={id:"lisbon"+year,days:rows.length,baseline:empty(),events:empty(),lost:0,exactLost:0,misses:[]};
 for(const [j,l] of rows.entries()){
   const [date,...clocks]=l.split(",");
   assert.equal(date,new Date(Date.UTC(year,0,j+1)).toISOString().slice(0,10));
   assert.equal(clocks.length,6);
   const defaultTimes=calculatePrayerEvents({date,latitude:38.72509,longitude:-9.1498,timezone:"Europe/Lisbon",method:"portugal"});
   const trial=calculateLisbonTimetableTrial({date});
   physical.push([date,trial.fajr.utcMinute].join(","));
   fields.forEach((key,i)=>{
     const before=minute(defaultTimes[key].time)-minute(clocks[i]);
     const after=minute(trial[key].time)-minute(clocks[i]);
     if(i!==0)assert.deepEqual(defaultTimes[key],trial[key]);
     assert.equal(trial[key].dayOffset,0);
     if(Math.abs(after)>1)sample.misses.push({date,key,after});
     for(const [counts,d] of [[sample.baseline[i],before],[sample.events[i],after]]){
       counts[0]++;counts[1]+=+(d===0);counts[2]+=+(Math.abs(d)<=1);
     }
     sample.lost+=+(Math.abs(before)<=1&&Math.abs(after)>1);
     sample.exactLost+=+(before===0&&after!==0);
   });
 }
 results.push(sample);
}
writeFileSync(process.argv[4],physical.join("\n")+"\n");
writeFileSync(new URL("../site/calendar/review/lisbon.json",import.meta.url),JSON.stringify(results)+"\n");
