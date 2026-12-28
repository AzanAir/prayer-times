// Isolate the pre-midnight branch before checking it against a different ephemeris.
import {readFileSync as read} from "node:fs";
import assert from "node:assert/strict";
import {solar} from "./summer-trial.mjs";
import {offsetResolver} from "../dist/timezone.js";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const points=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url)));
const {years}=JSON.parse(read(new URL("../site/calendar/review/transition.json",import.meta.url)));
const iso=d=>new Date(d*86400000).toISOString().slice(0,10);
for(const [year,expected] of Object.entries(years)){
 let affected=0,changed=0;
 for(const p of points){
   if(p.latitude<48||p.latitude>67)continue;
   const offset=offsetResolver(p.timezone);
   const dawn=day=>solar(day,p.latitude,p.longitude,16).times[0];
   let day=Date.UTC(+year,5,21)/86400000;
   if(Number.isFinite(dawn(day)))continue;
   while(!Number.isFinite(dawn(day)))day++;
   const minute=day*1440+Math.round(dawn(day));
   if(minute+offset(minute)>=day*1440)continue;
   const base={...p,diyanetProfile:"world",polar:"seasonal"};
   const days=Array.from({length:100},(_,i)=>iso(day+i-1));
   const a=days.map(date=>calc({...base,date}));
   const b=days.map(date=>calc({...base,date,diyanetDawnTransition:"pre-midnight"}));
   const changes=[];
   for(const [i,date] of days.entries()){
     if(a[i].fajr.utcMinute===b[i].fajr.utcMinute)continue;
     changes.push({date,base:a[i].fajr.utcMinute,trial:b[i].fajr.utcMinute,offset:b[i].fajr.dayOffset});
   }
   if(!changes.length)continue;
   assert.equal(changes[0].date,days[0]);
   assert.equal(changes[1].date,days[1]);
   assert.equal(changes[1].offset,-1);
   changed+=changes.length;
   affected++;
   console.log(JSON.stringify({id:p.id,lat:p.latitude,lon:p.longitude,zone:p.timezone,changes}));
 }
 assert.equal(affected,expected.affected);
 assert.equal(changed,expected.changed);
}
