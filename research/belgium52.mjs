// Fixed 2010 Belgian test. Predict all boundaries before opening the printed clocks.
// Run in prayer-times after belgium51.py, using the same offline heights.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {yearModel} from "./mwl51-model.mjs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const dir="test-data/private/swarm/belgium51/";
const checks=JSON.parse(readFileSync("site/calendar/review/belgium51.json")).digests;
function pinned(file) {
 const b=readFileSync(file);
 assert.equal(createHash("sha256").update(b).digest("hex"),checks[file.split("/").pop()]);
 return b;
}
pinned("research/mwl51-model.mjs");
const points=JSON.parse(pinned(dir+"points.json"));
const dem=JSON.parse(pinned(dir+"dem.json")).elevation;
const day=i=>new Date(Date.UTC(2010,0,i+1));
const stamp=i=>day(i).toISOString().slice(5,10);
const start=Date.UTC(2010,0,1);
const gap=(t,v)=>Math.abs((Math.round(t)-v+2160)%1440-720);
function predict(point,height){
 const {direct,list,ratio}=yearModel(point,2010,height);
 const dusk=direct.map((_,i)=>new SolarTime(day(i),point,height,height).hourAngle(-18,true)*60);
 const dawn=direct.map(r=>r[0]);
 const index=direct.map((_,i)=>i&&dusk[i-1]+(i>=86&&i<303?120:60)>=1440?i-1:i);
 const compute=round=>{
   const stable=(i,k)=>{
     const j=k===5?index[i]:i,values=k===5?dusk:dawn;
     if(!Number.isFinite(values[j]))return false;
     return ![(j+364)%365,(j+1)%365].some(n=>
       (k===5?1:-1)*(round(values[j])-round(values[n]))>10);
   };
   const rows=direct.map(r=>r.slice());
   const valid=rows.filter((_,i)=>stable(i,5));
   const fraction=valid.reduce((sum,row)=>sum+(row[5]-row[4])/(1440+row[1]-row[4]),0)/valid.length;
   const windows={};
   for(const k of [0,5]){
     const a=rows.findIndex((_,i)=>!stable(i,k)),z=rows.findLastIndex((_,i)=>!stable(i,k));
     assert(a>0&&z<364&&a<z);
     windows[k]=[a,z];
     const sign=k===0?1:-1;
     for(let i=a;i<=z;i++){
       const near=i-a<=z-i?a-1:z+1;
       const ramp=direct[near][k]+sign*5*Math.abs(i-near);
       const target=direct[i][k===0?1:4]-sign*fraction*(1440+direct[i][1]-direct[i][4]);
       rows[i][k]=sign*(target-ramp)>5?ramp:target;
     }
   }
   return {rows,windows,fraction};
 };
 const frozen=compute(Math.round);
 assert.equal(frozen.fraction,ratio);
 assert.deepEqual(frozen.rows,list);
 return {point,frozen,raw:compute(v=>v)};
}
const forecasts=points.map((point,i)=>predict(point,dem[i]));
const source=JSON.parse(pinned(dir+"rows.json"));
const seq=()=>[0,0,0,0];
for(const k of [0,5]){
 const stats={k,n:0,windows:0,baselineStart:0,rawStart:0,baselineEnd:0,rawEnd:0,baseline:seq(),raw:seq(),gain:seq(),loss:seq()};
 for(const {point,frozen,raw} of forecasts){
   const dates=source[point.source].map(([date,dst,t])=>({i:(Date.parse(date)-start)/86400000,clock:t[k],zone:dst?120:60}));
   const marked=dates.filter(d=>d.clock.startsWith("*#"));
   const a=marked[0].i,z=marked.at(-1).i;
   const known=dates.some(d=>d.i===a-1&&!d.clock.includes("#"));
   const [f0,f1]=frozen.windows[k],[r0,r1]=raw.windows[k];
   if(known){
     stats.windows++;
     stats.baselineStart+=+(a===f0);
     stats.rawStart+=+(a===r0);
   }
   stats.baselineEnd+=+(z===f1);
   stats.rawEnd+=+(z===r1);
   let gains=0,losses=0;
   for(const {i,clock,zone} of dates){
     const t=Number(clock.slice(-5,-3))*60+Number(clock.slice(-2));
     const b=gap(frozen.rows[i][k]+zone,t),r=gap(raw.rows[i][k]+zone,t);
     assert(Number.isFinite(b)&&Number.isFinite(r));
     stats.n++;
     for(let j=0;j<=3;j++){
       stats.baseline[j]+=+(b<=j);stats.raw[j]+=+(r<=j);
       stats.gain[j]+=+(b>j&&r<=j);stats.loss[j]+=+(b<=j&&r>j);
     }
     gains+=+(b>3&&r<=3);losses+=+(b<=3&&r>3);
   }
   console.log(point.source,known?stamp(a):"?",stamp(f0),stamp(r0),stamp(z),stamp(f1),stamp(r1),gains,losses);
 }
 console.log(JSON.stringify(stats));
}
