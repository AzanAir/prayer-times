import {readFileSync, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakim2027Trial,calculateJakimZoneEvents} from "../dist/index.js";
import districts from "./selangor-2027.json" with {type:"json"};
const folder=process.argv[2];
const file=f=>readFileSync(folder+"/"+f,"utf8");
const review=f=>new URL("../site/calendar/review/"+f+".json",import.meta.url);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(-2));
const empty=()=>keys.map(()=>[0,0,0]);
const results=[];
const oldPoints=JSON.parse(readFileSync(review("zones"))).SGR01.points;
const fromPairs=pairs=>pairs.map(([latitude,longitude])=>({latitude,longitude}));
const old=fromPairs([...oldPoints,[2.63475,101+37/60+35.6/3600]]);
const html= file("petaling.html").split("<tbody>")[1].split("</tbody>")[0];
const january=[...html.matchAll(/class="prayer-schedule__time">(\d\d:\d\d)</g)].map(m=>minute(m[1]));
assert.equal(january.length,31*7);
for(const {area,source,digest,points} of districts){
 const wasSGR01=["gombak","hulu-selangor","hulu-langat","petaling","sepang"].includes(area);
 const data=file(area+".csv");
 assert.equal(createHash("sha256").update(data).digest("hex"),digest);
 const rows=data.trim().split("\n"),control=file(area+"-physical.csv").trim().split("\n");
 assert.equal(rows.length,365);
 assert.equal(rows.length,control.length);
 const s={id:area,source,days:365,events:empty(),physical:[0,0,0],dawnHistogram:{},extraTwo:[0,0,0],misses:[],
   ...(wasSGR01?{old:empty(),lost:0,exactLost:0}:{})};
 for(const [j,l] of rows.entries()){
   const [date,...values]=l.split(","),ref=values.map(Number);
   assert.equal(date,new Date(Date.UTC(2027,0,j+1)).toISOString().slice(0,10));
   if(area==="petaling"&&j<31)assert.deepEqual(ref,january.slice(j*7+1,j*7+7));
   const [day,seconds]=control[j].split(",");
   assert.equal(date,day);
   const independent=Math.ceil(Number(seconds)/60);
   const trial=calculateJakim2027Trial({date,area});
   assert.deepEqual(trial,calculateJakimZoneEvents({date,points:fromPairs(points)}));
   const original=wasSGR01&&calculateJakimZoneEvents({date,points:old});
   function add(t,d){
     assert.ok(Number.isInteger(d));
     t[0]++;t[1]+=+(d===0);t[2]+=+(Math.abs(d)<=1);
   }
   add(s.physical,minute(trial.fajr.time)-independent);
   keys.forEach((key,i)=>{
     const d=minute(trial[key].time)-ref[i];
     add(s.events[i],d);
     if(i===0){
       s.dawnHistogram[d]=(s.dawnHistogram[d]??0)+1;
       add(s.extraTwo,d+2);
     }
     if(Math.abs(d)>1)s.misses.push({date,key,d,...(i===0?{independentDelta:independent-ref[i]}:{})});
     if(original){
       const b=minute(original[key].time)-ref[i];
       add(s.old[i],b);
       s.lost+=+(Math.abs(b)<=1&&Math.abs(d)>1);
       s.exactLost+=+(b===0&&d!==0);
     }
   });
 }
 results.push(s);
 console.log(area,s.physical,s.lost,s.exactLost,s.misses);
}
assert.equal(new Set(results.map(r=>r.id)).size,9);
writeFileSync(review("selangor-year"),JSON.stringify(results)+"\n");
