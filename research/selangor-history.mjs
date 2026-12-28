import {calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
import districts from "./selangor-2027.json" with {type:"json"};
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import sources from "./selangor-history.json" with {type:"json"};
const minute=e=>parseInt(e.time)*60+Number(e.time.slice(-2));
function record(row,delta){
 assert.ok(Number.isInteger(delta));
 row[0]++;
 row[1]+=Number(delta===0);
 row[2]+=Number(Math.abs(delta)<=1);
}
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const results=[];
for(const z of [2,3])for(const year of [23,24,25,26]){
 const id="zone"+z+"-"+year;
 const text=readFileSync(process.argv[2]+"/"+id+".csv","utf8");
 assert.equal(createHash("sha256").update(text).digest("hex"),sources[id].digest);
 const anchors=z===2?[[3+49/60,100+49/60]]:[[3+1/60,101+15/60]];
 const areas=z===2?["sabak-bernam","kuala-selangor"]:["klang","kuala-langat"];
 const edges=districts.filter(d=>areas.includes(d.area)).flatMap(d=>d.points);
 assert.equal(edges.length,4);
 const empty=()=>keys.map(()=>[0,0,0]);
 const days=(Date.UTC(2001+year,0,1)-Date.UTC(2000+year,0,1))/86400000;
 const study={id,days,url:sources[id].url,baseline:empty(),events:empty(),geometry:empty(),lost:0,exactLost:0};
 const solar=readFileSync(process.argv[2]+"/solar-"+id+".csv","utf8").trim().split("\n");
 assert.equal(solar.length,days);
 if(id==="zone3-26")study.summit={baseline:empty(),events:empty()};
 for(const [j,l] of text.trim().split("\n").entries()){
  const [date,...values]=l.split(",");
  assert.equal(date,new Date(Date.UTC(2000+year,0,j+1)).toISOString().slice(0,10));
  assert.equal(values.length,6);
  const [day,...raw]=solar[j].split(",");
  assert.equal(day,date);
  assert.equal(raw.length,6);
  const compare=(pairs,target,verify=false)=>{
   const points=pairs.map(([latitude,longitude])=>({latitude,longitude}));
   const e=calculateJakimZoneEvents({date,points});
   if(verify)assert.deepEqual(e,calculateJakimHistoricalZone({zone:"SGR0"+z,date}));
   return keys.map((k,i)=>{
    const d=minute(e[k])-Number(values[i]);
    record(target[i],d);
    if(verify){
      const physical=i===1?Math.floor(+raw[i]):Math.ceil(Math.floor(+raw[i]*60)/60);
      record(study.geometry[i],minute(e[k])-physical);
    }
    return d;
   });
  };
  const b=compare(anchors,study.baseline);
  const a=compare([...anchors,...edges.filter((_,i)=>i%2===1)],study.events,true);
  if(study.summit){
   const summit=calculateJakimHistoricalZone({date,zone:"SGR03",site:"bukit-jugra-summit"});
   keys.forEach((key,i)=>{
     const adjustment=key==="sunrise"?-1:key==="maghrib"?1:0;
     record(study.summit.baseline[i],a[i]-adjustment);
     record(study.summit.events[i],minute(summit[key])-Number(values[i])-adjustment);
   });
  }
  const alt=compare(edges,study.allEdges??=empty());
  study.altExactLost=(study.altExactLost??0)+alt.filter((d,i)=>d!==0&&b[i]===0).length;
  if(a.some(x=>Math.abs(x)>1)) (study.misses??=[]).push({date,diff:a});
  study.lost+=a.filter((d,i)=>Math.abs(d)>1&&Math.abs(b[i])<=1).length;
  study.exactLost+=a.filter((d,i)=>d!==0&&b[i]===0).length;
 }
 assert.equal(study.events[0][0],days);
 console.log(id,...[study.baseline,study.events].map(list=>list.map(x=>x[2]).join("/")),study.lost,study.exactLost);
 results.push(study);
}
writeFileSync(new URL("../site/calendar/review/selangor-history.json",import.meta.url),JSON.stringify(results)+"\n");
