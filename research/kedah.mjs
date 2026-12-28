import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateJakimZoneEvents} from "../dist/index.js";
import refs from "./malaysia-jupem.json" with {type:"json"};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0]);
const dms=([a,b,c])=>a+b/60+c/3600;
const clock=s=>parseInt(s)*60+Number(s.slice(3,5));
const score=(r,d)=>{r[0]++;r[1]+=+(d===0);r[2]+=+(Math.abs(d)<=1)};
const report=[];
for(const year of [2026,2024]){
 const rows=readFileSync(process.argv[2]+"/kedah"+year+".csv","utf8").trim().split("\n");
 for(const [zone,start] of [["KDH02",6],["KDH05",12]]){
  const r={zone,year,baseline:empty(),trial:empty(),calibration:0,days:0,lost:0,exactLost:0,gained:0,exceptions:[],fixed:0};
  const anchors=new Map();
  for(const [j,l] of rows.entries()){
   const [date,hijri,...values]=l.split(",");
   assert.equal(date,new Date(Date.UTC(year,0,j+1)).toISOString().slice(0,10));
   assert.match(hijri,/^14\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|30)$/);
   const month=hijri.slice(0,7);
   const v=values.map(Number);
   assert.equal(v.length,18);
   assert.ok(v.every(t=>Number.isInteger(t)&&t>=0&&t<1440));
   const delta=keys.map((_,i)=>v[start+i]-v[i]);
   if(!anchors.has(month)){
    anchors.set(month,delta);
    r.calibration++;
    continue;
   }
   const offsets=anchors.get(month);
   const [base,own]=["KDH01",zone].map(z=>calculateJakimZoneEvents({date,points:refs[z].points.map(([lat,lon])=>({latitude:dms(lat),longitude:dms(lon)}))}));
   r.days++;
   for(const [i,key] of keys.entries()){
    if(delta[i]===offsets[i])r.fixed++;
    else r.exceptions.push([date,key,delta[i]-offsets[i]]);
    const a=clock(own[key].time)-v[start+i];
    const b=clock(base[key].time)+offsets[i]-v[start+i];
    score(r.baseline[i],a);score(r.trial[i],b);
    r.gained+=+(Math.abs(a)>1&&Math.abs(b)<=1);
    r.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
    r.exactLost+=+(a===0&&b!==0);
   }
  }
  assert.equal(anchors.size,13);
  console.log(zone,year,r.days,r.fixed,r.exceptions.length,r.gained,r.lost,r.exactLost,r.trial.map(e=>e[2]));
  report.push(r);
 }
}
writeFileSync(new URL("../site/calendar/review/kedah.json",import.meta.url),JSON.stringify(report)+"\n");
