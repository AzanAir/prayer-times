import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents} from "../dist/index.js";
import {point,keys,times} from "./moscow110-plan.mjs";
import {read2024} from "./moscow127-year.mjs";

const hash=data=>createHash("sha256").update(data).digest("hex");
const forecast=date=>[times(calculatePrayerEvents({...point,date})),times(trial({date,mode:"retain-close"}))];
export function replay(year){
 const rows=[];
 for(let ms=Date.UTC(year,0,1);ms<Math.min(Date.UTC(year+1,0,1),Date.UTC(2027,1,1));ms+=86400000){
  const date=new Date(ms).toISOString().slice(0,10);
  rows.push([date,...forecast(date)]);
 }
 return rows;
}
export const digest=rows=>hash(JSON.stringify(rows));
const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(-2));
const pad=i=>String(i+1).padStart(2,"0");
if(import.meta.main){
 const files=["moscow136/days20.json","moscow136/days.json","moscow135/days.json","moscow134/days.json","moscow137/days.json","regions45/ruRegion.csv","regions45/ru2026.csv","moscow71/jan27.txt"];
 const posters=read2024().monthData.flat();
 const jumps=[];
 let prev;
 const years=files.map((file,i)=>{
  const year=2020+i,raw=readFileSync("test-data/private/swarm/"+file);
  const table=year<=2024?JSON.parse(raw):Object.fromEntries(raw.toString().trim().split("\n").map((line,j)=>{
   const cells=line.split(year===2027?" ":",");
   return [year===2027?"2027-01-"+pad(j):cells.shift(),cells.map(minutes)];
  }));
  const rows=replay(year);
  assert.deepEqual(Object.keys(table).sort(),rows.map(row=>row[0]));
  const counters=()=>keys.map(()=>[0,0,0,0]);
  const base=counters(),safe=counters(),worse=keys.map(()=>0),better=keys.map(()=>0);
  for(const [j,[date,b,t]] of rows.entries()){
   const ref=table[date];
   assert.equal(ref.length,6);
   if(year===2024)assert.deepEqual(ref,posters[j].map(minutes));
   ref.forEach((v,k)=>{
    assert.ok(Number.isInteger(v)&&v>=0&&v<1440);
    const x=Math.abs(v-b[k]),y=Math.abs(v-t[k]);
    for(let n=0;n<=3;n++){
     base[k][n]+=Number(x<=n);
     safe[k][n]+=Number(y<=n);
    }
    worse[k]+=Number(y>x);
    better[k]+=Number(y<x);
    if(prev&&Math.abs(t[k]-prev.t[k])>8)jumps.push({date,key:keys[k],model:t[k]-prev.t[k],observed:v-prev.ref[k]});
   });
   prev={ref,t};
  }
  const url=year===2027?"https://t.me/DUM_RF/6066":year===2026?"https://new.dumrf.ru/vremia-molitv":"https://www.dummo.ru/files/praytime"+year+".pdf";
  return {year,url,days:rows.length,sourceDigest:hash(raw),digest:digest(rows),base,safe,worse,better};
 });
 const next=times(calculatePrayerEvents({...point,date:"2027-02-01"}));
 const fallback=next.map((n,k)=>n-prev.t[k]);
 writeFileSync("site/calendar/review/moscow137.json",JSON.stringify({keys,years,jumps,fallback})+"\n");
 console.log(jumps,fallback);
 for(const y of years)console.log(y.year,y.worse,y.safe.map(r=>y.days-r[3]));
}
