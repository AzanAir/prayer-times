import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
import ministry from "../site/calendar/review/amman75.json" with {type:"json"};
import winter from "../site/calendar/review/amman113.json" with {type:"json"};
import iftaa from "../site/calendar/review/amman92.json" with {type:"json"};
const hash=b=>createHash("sha256").update(b).digest("hex");
const raw=read("test-data/private/swarm/amman141/march.csv");
assert.equal(hash(raw),"9b12502d3a8ea039bddc5684e8e71e1b6541b6c92d157d4ca6e9420c91774573");
const {index}=JSON.parse(read("test-data/private/swarm/amman62/visual.json"));
const control=read("test-data/private/0.5.0/additional/jordan/amman-zarqa.csv","utf8").split(/\r?\n/).find(l=>l.startsWith("2026-03-18,")).split(",").slice(1);
const fresh=winter.combined.map(({key})=>({key,n:0,worse:0,base:[0,0,0,0],trial:[0,0,0,0],lost:[0,0,0,0]}));
const combined=structuredClone(winter.combined);
const minute=s=>{assert.match(s,/^([01]\d|2[0-3]):[0-5]\d$/);return parseInt(s)*60+Number(s.slice(-2))};
const dates=[],forecast=[],misses=[];
let repeats=0;
for(const line of raw.toString().trim().split("\n")){
 const [date,row,...values]=line.split(",");
 assert.equal(values.length,6);
 if(date==="2026-03-18"){assert.deepEqual(values,control);repeats+=6;continue;}
 assert.equal(ministry.dates.includes(date),date in index);
 assert.ok(!winter.dates.some(d=>d.date===date)&&!iftaa.urls[date]);
 const base=calculatePrayerEvents({...ministry.station,date});
 const trial=calculateAmmanTimetableTrial({date});
 assert.deepEqual(calculateAmmanTimetableTrial({date,mode:"sunrise-only"}),{...base,sunrise:trial.sunrise});
 const added=[];
 for(const [j,{key}] of fresh.entries()){
  const ref=minute(values[j]);
  if(key==="sunrise"&&date in index){assert.equal(ref,index[date]);repeats++;continue;}
  added.push(key);
  const x=minute(base[key].time)-ref,y=minute(trial[key].time)-ref;
  if(Math.abs(y)>3)misses.push({date,key,x,y});
  for(const s of [fresh[j],combined[j]]){
   s.n++;s.worse+=Number(Math.abs(y)>Math.abs(x));
   for(let t=0;t<=3;t++){
    s.base[t]+=Number(Math.abs(x)<=t);
    s.trial[t]+=Number(Math.abs(y)<=t);
    s.lost[t]+=Number(Math.abs(x)<=t&&Math.abs(y)>t);
   }
  }
 }
 dates.push({date,row:+row,added});
 forecast.push([date,...[base,trial].flatMap(e=>fresh.map(({key})=>e[key].utcMinute))]);
}
console.log(fresh.map(s=>[s.key,s.base,s.trial,s.worse]),misses);
write("site/calendar/review/amman141.json",JSON.stringify({pin:hash(raw),digest:hash(JSON.stringify(forecast)),dates,repeats,fresh,combined,misses})+"\n");
