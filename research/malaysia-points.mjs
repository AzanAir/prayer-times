// Omit each point in turn and test whether the calendars distinguish it.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakim2027Trial,calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sources=JSON.parse(readFileSync(new URL("malaysia-years.json",import.meta.url)));
const west=[3+44/60+30/3600,101+23/60+3/3600];
const south=[2+38/60+5.1/3600,101+37/60+35.6/3600];
const wly=[3+11/60+18/3600,101+45/60+25/3600],sgr=[2+56/60+24/3600,101+54/60+41/3600];
const recent=[[3.15534,101.61347],[3.19142,101.75872],[2.89906,101.65841],[2.92907,101.73129]];
const minute=e=>parseInt(e.time)*60+Number(e.time.slice(-2));
const table=[];
const scores=()=>keys.map(()=>[0,0,0]);
for(const [id,src] of Object.entries(sources)){
 if(id.startsWith("lbn"))continue;
 const modern=id==="wly27";
 const zone=id.startsWith("wly")?"WLY01":"SGR01";
 const sites=modern?recent:[west,zone==="WLY01"?wly:sgr,south];
 const content=readFileSync(process.argv[2]+"/direct-"+id+".csv","utf8");
 assert.equal(createHash("sha256").update(content).digest("hex"),src.digest);
 const variants=sites.map((_,k)=>({action:"drop"+k,set:sites.filter((_,i)=>i!==k)}));
 if(!modern)variants.push({action:"swapEast",set:[west,zone==="WLY01"?sgr:wly,south]});
 for(const v of variants)table.push(v.row={id,action:v.action,days:0,events:scores(),baseline:scores(),changed:Array(6).fill(0),exactLost:0,exactGained:0});
 for(const line of content.trim().split("\n")){
  const [date,...values]=line.split(",");
  const base=modern?calculateJakim2027Trial({date,area:zone}):calculateJakimHistoricalZone({date,zone});
  const run=set=>calculateJakimZoneEvents({date,points:set.map(([latitude,longitude])=>({latitude,longitude}))});
  assert.deepEqual(run(sites),base);
  for(const {row:r,set} of variants){
   const test=run(set);
   r.days++;
   keys.forEach((key,i)=>{
    const a=minute(base[key])-values[i],b=minute(test[key])-values[i];
    assert.ok(Math.abs(a)<=1&&Number.isInteger(b));
    r.changed[i]+=+(a!==b);
    r.exactLost+=+(a===0&&b!==0);
    r.exactGained+=+(a!==0&&b===0);
    for(const [score,d] of [[r.baseline[i],a],[r.events[i],b]]){
     score[0]++;score[1]+=+(d===0);score[2]+=+(Math.abs(d)<=1);
    }
   });
  }
 }
}
assert.equal(table.length,48);
const summary=[];
for(const group of ["wly","sgr","wly27"]){
 const rows=table.filter(d=>group==="wly27"?d.id===group:d.id.startsWith(group)&&d.id!=="wly27");
 for(const action of new Set(rows.map(d=>d.action))){
  const sub=rows.filter(d=>d.action===action);
  const sum=f=>sub.reduce((n,r)=>n+f(r),0);
  const r={id:group+action,days:sum(x=>x.days),changed:keys.map((_,i)=>sum(x=>x.changed[i])),
   exactLost:sum(x=>x.exactLost),exactGained:sum(x=>x.exactGained)};
  for(const k of ["events","baseline"])r[k]=scores().map((a,i)=>a.map((_,j)=>sum(x=>x[k][i][j])));
  summary.push(r);
  console.log(r.id,r.days,r.events.map(e=>e[0]-e[2]).join("/"),r.changed.join("/"),r.exactLost,r.exactGained);
 }
}
writeFileSync(new URL("../site/calendar/review/malaysia-points.json",import.meta.url),JSON.stringify({summary,table},null,2)+"\n");
