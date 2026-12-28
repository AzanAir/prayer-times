// Run with the arguments used for kingston-columns. No printed value from
// the target date enters the forecast. Only the two horizon columns persist.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {londonMonth} from "./isna-schedules.mjs";
import {sheets} from "./kingston-columns.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const kingston={latitude:44.28452,longitude:-76.54206,timezone:"America/Toronto",method:"isna"};
const all=[...sheets.values()].flat().sort((a,b)=>a.date.localeCompare(b.date));
assert.equal(new Set(all.map(r=>r.date)).size,973);
const jpl=new Map(["j22","kingston-jpl"].flatMap(f=>readFileSync(process.argv[2]+"/"+f+".csv","utf8").trim().split(/\r?\n/).map(l=>l.split(","))));
const stats=()=>({counts:[0,0,0,0],loss:[0,0,0,0],outside60:0,peak:0});
function score(r,v,base,target,cross){
 const delta=Math.abs(v-target);
 for(let n=0;n<4;n++){
  r.counts[n]+=+(delta<=n);
  r.loss[n]+=+(delta>n&&Math.abs(base-target)<=n);
 }
 if(cross===null)return;
 const seconds=Math.abs(v-cross)*60;
 r.outside60+=+(seconds>60);
 r.peak=Math.max(r.peak,Math.round(seconds*1000)/1000);
}
function replay(size,carry,point=kingston,observations=all){
const cache=new Map();
function entry(day){
 if(cache.has(day))return cache.get(day);
 const instant=new Date(day*86400e3),date=instant.toISOString().slice(0,10);
 const e=calculatePrayerEvents({...point,date}),s=new SolarTime(instant,point);
 const utc=k=>e[k].utcMinute-day*1440;
 const west=utc("fajr")-parseInt(e.fajr.time)*60-Number(e.fajr.time.slice(-2));
 const result={base:utc("fajr"),horizon:[utc("sunrise"),utc("maghrib")],west,
  reflect:Math.ceil(60*(2*s.transit-s.hourAngle(-15,true))),cross:60*s.hourAngle(-15,false)};
 cache.set(day,result);
 return result;
}

 const years={},history=new Map();
 let repeatedYear;
 for(const {date,target} of observations){
  const year=date.slice(0,4),day=Date.parse(date)/86400e3,t=entry(day);
  const r=years[year]??={days:0,fresh:0,lag:0,raw:stats(),trial:stats(),s60:stats(),s90:stats(),s120:stats(),repeated:[],misses:[]};
  const err=[0,0];
  let n=0;
  for(let i=1;i<=size;i++){
   const prev=history.get(day-i);
   if(!prev||entry(day-i).west!==t.west)break;
   n++;
   for(const k of [0,1])err[k]+=Math.abs(entry(day-i).horizon[k]-prev[k])-Math.abs(entry(day-i-1).horizon[k]-prev[k]);
  }
  if(t.west!==240||repeatedYear!==year)repeatedYear=undefined;
  const lag=(carry&&repeatedYear===year)||err.every(x=>x>0);
  const hint=entry(day-Number(lag)).reflect;
  const value=Math.max(t.base-1,Math.min(t.base+2,hint));
  const cross=point===kingston?+jpl.get(date):null;
  if(point===kingston)assert.ok(Number.isFinite(cross));
  // The prediction is fixed before scoring or reading today's printed horizon.
  r.days++;r.lag+=+lag;r.fresh+=+(n===0);
  score(r.raw,t.base,t.base,target[0],cross);
  score(r.trial,value,t.base,target[0],cross);
  if(Math.abs(value-target[0])>1)r.misses.push({date,delta:value-target[0]});
  if(cross!==null)for(const radius of [60,90,120]){
   const bounded=Math.max(Math.ceil(t.cross-radius/60),Math.min(Math.floor(t.cross+radius/60),value));
   score(r["s"+radius],bounded,t.base,target[0],cross);
  }
  const pair=[target[1],target[4]],prior=history.get(day-1);
  assert.ok(pair.every(Number.isInteger));
  if(t.west===240&&entry(day-1).west===300&&prior&&prior.every((v,k)=>v===pair[k])){
   repeatedYear=year;
   r.repeated.push(date);
  }
  history.set(day,pair);
 }
 return {size,carry,years};
}
const output=[replay(7,true),replay(7,false),...[1,3,14,30].map(n=>replay(n,true))];
for(const {size,carry,years} of output){
 const rows=Object.values(years);
 console.log(size,carry,...["raw","trial","s60","s90","s120"].map(k=>[0,1].map(n=>rows.reduce((s,r)=>s+r[k].counts[n],0)).join("/")));
 if(size===7&&carry)for(const [y,r] of Object.entries(years))console.log(y,r.raw.counts,r.trial,r.misses,r.s120);
}
// London prints six events. Ocean County lacks sunrise and cannot run this test.
const london={latitude:42.9317,longitude:-81.19197,timezone:"America/Toronto",method:"isna"};
const observed=londonMonth(process.argv[5]+"/icswo.html").map(([day,...local])=>{
 const date="2026-12-"+day.padStart(2,"0");
 assert.equal(local.length,6);
 return {date,target:local.map(m=>m+300)};
});
const {days,raw,trial}=replay(7,true,london,observed).years[2026];
const measured=({counts,loss})=>({counts,loss});
const control={days,raw:measured(raw),trial:measured(trial)};
console.log(control);
writeFileSync(new URL("../site/calendar/review/kingston-rolling.json",import.meta.url),JSON.stringify({trials:output,control})+"\n");
