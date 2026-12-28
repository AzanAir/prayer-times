// Scheduling and ordering only. No provider data is used here.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const dates=Array.from({length:365},(_,i)=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
const sample=new Set(["2027-03-20","2027-06-21","2027-09-22","2027-12-21"]);
const result=[];
for(const moonsightingProfile of [undefined,"method-0","method-1"]){
 const r={profile:moonsightingProfile??"default",all:0,high:0,failures:[],overnight:[],rolled:0};
 for(const {latitude,longitude,timezone,id} of catalog){
   const high=Math.abs(latitude)>=55;
   let previous;
   for(const date of high?dates:sample){
     if(sample.has(date))r.all++;
     if(high)r.high++;
     let e;
     try {e=calc({latitude,longitude,timezone,date,method:"moonsighting",madhab:"hanafi",moonsightingProfile})}
     catch(err){r.failures.push([id,date,err.message]);previous=undefined;continue}
     const events=Object.values(e);
     assert.ok(events.every((v,i)=>Number.isFinite(v.utcMinute)&&(!i||v.utcMinute>events[i-1].utcMinute)));
     if(high&&previous>=e.fajr.utcMinute)r.overnight.push([id,date,previous-e.fajr.utcMinute]);
     previous=e.isha.utcMinute;
     r.rolled+=+(e.isha.dayOffset===1);
   }
 }
 console.log(r.profile,r.all,r.high,r.failures.length,r.overnight.length,r.rolled);
 result.push(r);
}
writeFileSync(new URL("../site/calendar/review/moonsighting-hanafi-stress.json",import.meta.url),JSON.stringify(result)+"\n");
