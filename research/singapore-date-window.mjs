// Diagnostic only. No forecast, and no archived values go to the library.
import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateJakimZoneEvents,calculateSingaporeTimetableTrial} from "../dist/index.js";
import zones from "../site/calendar/review/zones.json" with {type:"json"};
const root="test-data/private/";
const here=root+"swarm/muis34/";
const loadSky=name=>new Map(read(here+name+".csv","utf8").trim().split("\n").map(line=>{
 const [date,...values]=line.split(",");
 return [date,values.map(Number)];
}));
const sky=loadSky("shadow"),ephem=loadSky("ephem");
assert.equal(sky.size,1826);assert.equal(ephem.size,1826);
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const limits=["03-23/04-22","03-12/04-10","03-02/03-31","02-19/03-21","02-08/03-10"];
const iso=(y,i)=>new Date(Date.UTC(y,0,i+1)).toISOString().slice(0,10);
const digests=[
 "41b40e41a078fb2643b59a23e422c3451e1686d2d06cea59a44c323092848cbd",
 "f36706c0139b30e321dae47c8d17bb496fc60b491f5e80a0664465a4a50b168a",
 "f5303aab49c2ca63a87a111ea0c7f56dcec80d9ca68f1a79213d96d1b52bb6ce",
 "29bc957d27c4b69d1228cccfdd9dd31bfaae2b430737362b0ab49cc442ef268c",
 "5bc702b253ca2433c104978fed34b19bf4a5ab66f48c2ad9ebb11eec522d0f78"
];
const results=[];
for(const zone of ["SG","WLY01","SGR01"])for(let year=2023;year<=(zone==="SG"?2027:2026);year++){
 const sg=zone==="SG";
 const file=sg?(year===2023?root+"swarm/muis5/muis2023.csv":here+"sgverify"+year+".csv"):
  year===2026?root+"0.5.0/additional/jakim/"+zone+"/2026.csv":root+"swarm/jakim/"+zone+"-"+year+".csv";
 const src=read(file,"utf8"),sha=createHash("sha256").update(src).digest("hex");
 if(sg)assert.equal(sha,digests[year-2023]);
 const lines=src.trim().split("\n");
 if(!sg)assert.equal(lines.shift(),"date,"+events.join(","));
 const days=lines.length;
 assert.equal(days,year===2024?366:365);
 const [from,until]=limits[year-2023].split("/");
 const points=sg?null:[...zones[zone].points,[2.63475,101+37/60+35.6/3600]].map(([latitude,longitude])=>({latitude,longitude}));
 const trials=[0,-1,1].map(shift=>({shift,early:0,rest:0,exact:events.map(()=>0),within:events.map(()=>0),lost:events.map(()=>0),lostExact:events.map(()=>0),over60:0,peak:0}));
 const models=sg?["vacuum","standard","warm"].map(name=>({name,exact:0,within:0,late:[],maxSeconds:0,otherHits:0,maxSpread:0,loss:0,priorExactLost:0})):null;
 for(const [i,line] of lines.entries()){
  const [stamp,...clocks]=line.split(",");
  assert.equal(stamp,iso(year,i));
  assert.equal(clocks.length,6);
  const target=clocks.map(minute);
  const fasting=stamp.slice(5)>=from&&stamp.slice(5)<until;
  const local=sg?calculateSingaporeTimetableTrial({date:stamp}):null;
  const baseline=[];
  for(const trial of trials){
   const date=iso(year,i+trial.shift);
   const times=sg?calculatePrayerEvents({date,latitude:1.28967,longitude:103.85007,method:"singapore",timezone:"Asia/Singapore",singaporeProfile:fasting?"upward-iftar":"upward"}):calculateJakimZoneEvents({date,points});
   for(const [j,key] of events.entries()){
    const diff=Math.abs(minute(times[key].time)-target[j]);
    if(sg&&j===3){
     const seconds=Math.abs(minute(times.asr.time)-sky.get(stamp)[0])*60;
     trial.over60+=+(seconds>60);
     trial.peak=Math.max(trial.peak,Math.round(seconds*10)/10);
    }
    if(!trial.shift)baseline[j]=local?Math.abs(minute(local[key].time)-target[j]):diff;
    trial.exact[j]+=+(diff===0);
    trial.within[j]+=+(diff<=1);
    trial.lost[j]+=+(diff>1&&baseline[j]<=1);
    trial.lostExact[j]+=+(diff!==0&&baseline[j]===0);
    if(j===3&&diff===0)trial[stamp.slice(5,7)<="02"?"early":"rest"]++;
   }
  }
  if(sg)for(const [k,t] of sky.get(stamp).entries()){
   const m=models[k],e=target[3]-Math.ceil(t);
   const other=ephem.get(stamp)[k];
   m.otherHits+=+(Math.abs(target[3]-Math.ceil(other))<=1);
   m.maxSpread=Math.max(m.maxSpread,Math.ceil(Math.abs(other-t)*60000)/1000);
   m.loss+=+(Math.abs(e)>1&&baseline[3]<=1);
   m.priorExactLost+=+(e!==0&&baseline[3]===0);
   m.exact+=+(e===0);
   m.within+=+(Math.abs(e)<=1);
   if(e>1)m.late.push(stamp);
   m.maxSeconds=Math.max(m.maxSeconds,Math.round(Math.abs(t-target[3])*600)/10);
  }
 }
 const winner=trials.reduce((a,b)=>a.early>=b.early?a:b);
 console.log(zone,year,winner.shift,trials.map(t=>t.early+"/"+t.rest),winner.exact.reduce((s,n)=>s+n),winner.lostExact.reduce((s,n)=>s+n),winner.lost.reduce((s,n)=>s+n));
 results.push({zone,year,days,sha,choice:winner.shift,trials,models});
}
writeFileSync("site/calendar/review/singapore-date-window.json",JSON.stringify(results,null,2)+"\n");
