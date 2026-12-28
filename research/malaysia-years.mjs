// The same calendar can occur in several studies. Do not pool it across them.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateJakim2027Trial, calculateJakimHistoricalZone,calculatePrayerEvents} from "../dist/index.js";
const sources=JSON.parse(read(new URL("malaysia-years.json",import.meta.url)));
const folder=process.argv[2];
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0]);
const points={wly:["WLY01",3.139,101.6869],sgr:["SGR01",3.0738,101.5183],lbn:["WLY02",5.2831,115.2308]};
const minute=e=>parseInt(e.time)*60+Number(e.time.slice(-2));
const output=[];
for(const [id,{digest,url}] of Object.entries(sources)){
 const [zone,latitude,longitude]=points[id.slice(0,3)];
 const year=2000+Number(id.slice(-2));
 const content=read(folder+"/direct-"+id+".csv","utf8");
 assert.equal(createHash("sha256").update(content).digest("hex"),digest);
 const rows=content.trim().split("\n");
 const solar=read(folder+"/solar-"+id+".csv","utf8").trim().split("\n");
 const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
 assert.equal(solar.length,days);
 assert.equal(rows.length,days);
 const data={id:"my"+id,zone,year,url,days,events:counts(),baseline:counts(),geometry:counts(),lost:0,exactLost:0,gained:0,misses:[]};
 for(const [j,l] of rows.entries()){
  const [date,...clocks]=l.split(",");
  assert.equal(date,new Date(Date.UTC(year,0,j+1)).toISOString().slice(0,10));
  const [day,...raw]=solar[j].split(",");
  assert.equal(date,day);
  assert.equal(clocks.length,6);
  assert.equal(raw.length,6);
  const local=calculatePrayerEvents({method:"jakim",latitude,longitude,timezone:"Asia/Kuala_Lumpur",date});
  const trial=year===2027?calculateJakim2027Trial({date,area:zone}):calculateJakimHistoricalZone({date,zone});
  keys.forEach((key,i)=>{
   const ref=Number(clocks[i]),t=minute(trial[key]);
   assert.equal(trial[key].dayOffset,0);
   const a=minute(local[key])-ref,b=t-ref;
   const independent=i===1?Math.floor(+raw[i]):Math.ceil(Math.floor(+raw[i]*60)/60);
   for(const [stats,delta] of [[data.baseline,a],[data.events,b],[data.geometry,t-independent]]){
    assert.ok(Number.isInteger(delta));
    stats[i][0]++;
    stats[i][1]+=+(delta===0);
    stats[i][2]+=+(Math.abs(delta)<=1);
   }
   if(Math.abs(b)>1)data.misses.push({date,key,ref,t,independent});
   data.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
   data.gained+=+(Math.abs(a)>1&&Math.abs(b)<=1);
   data.exactLost+=+(a===0&&b!==0);
  });
 }
 output.push(data);
}
const sum=(a,f)=>a.reduce((s,d)=>s+f(d),0);
for(const code of ["WLY01","SGR01","WLY02","all"]){
 const group=output.filter(d=>code==="all"||d.zone===code);
 console.log(code,sum(group,d=>d.days),sum(group,d=>d.lost),sum(group,d=>d.exactLost),sum(group,d=>d.gained),
   ...["baseline","events","geometry"].map(k=>[1,2].map(i=>sum(group,d=>sum(d[k],e=>e[i])))));
}
console.log(output.flatMap(d=>d.misses));
writeFileSync(new URL("../site/calendar/review/malaysia-years.json",import.meta.url),JSON.stringify(output,null,2)+"\n");
