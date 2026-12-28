// Offline replay against privately saved annual tables from the committee calculator.
import assert from "node:assert/strict";
import { readFileSync,writeFileSync } from "node:fs";
import { minute,readCalendar } from "./moonsighting-calendar.mjs";
import { calculatePrayerEvents } from "../dist/index.js";
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
function evaluate(id,method){
 const point=catalog.find(p=>p.id===id);
 const {latitude,longitude,timezone}=point;
 const {days,rollovers,sha256}=readCalendar(process.argv[2],point,2027,method);
 const empty=()=>keys.map(()=>[0,0,0,0]);
 const baseline=empty(),profile=empty(),loss=empty(),outliers=[];
 for(const {date,clocks} of days){
   const o={latitude,longitude,timezone,date,method:"moonsighting",madhab:method===2?"standard":"hanafi"};
   const raw=calculatePrayerEvents(o);
   const fit=calculatePrayerEvents({...o,moonsightingProfile:"method-"+method});
   const deltas=keys.map((key,k)=>{
     const ref=clocks[k];
     const diff=e=>minute(e.time)+1440*e.dayOffset-ref;
     const a=diff(raw[key]),b=diff(fit[key]);
     for(let j=0;j<=3;j++){
       baseline[k][j]+=+(Math.abs(a)<=j);
       profile[k][j]+=+(Math.abs(b)<=j);
       loss[k][j]+=+(Math.abs(a)<=j&&Math.abs(b)>j);
     }
     return b;
   });
   if(deltas.some(d=>Math.abs(d)>1))outliers.push({date,deltas});
 }
 return {id,latitude,longitude,timezone,method,sha256,baseline,profile,loss,rollovers,outliers};
}
const results=["25W9J","XPNZV","7YLHL","JK84T","7Z46E","6Y6XR"].map(id=>evaluate(id,2));
for(const id of ["7Z46E","XPNZV","25W9J"])for(const m of [0,1])results.push(evaluate(id,m));
writeFileSync(new URL("../site/calendar/review/moonsighting-world.json",import.meta.url),JSON.stringify(results)+"\n");
