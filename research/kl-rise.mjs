import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakimZoneEvents,calculateJakimHistoricalZone} from "../dist/index.js";
import sources from "./malaysia-years.json" with {type:"json"};
import zones from "../site/calendar/review/zones.json" with {type:"json"};
const read=p=>readFileSync(join(process.argv[2],p),"utf8");
const csv=s=>s.trim().split(/\r?\n/).map(line=>line.split(","));
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const observations=new Map();
for(const [date,site,a,b] of csv(read("swarm/wly18/physical.csv"))){
 if(!observations.has(date))observations.set(date,{});
 const g=observations.get(date);
 assert.ok(!g[site]&&Math.abs(a-b)<1/60);
 g[site]=[+a,+b];
}
assert.equal(observations.size,2557);
const report={years:[],conflicts:[]};
for(let year=2020;year<=2026;year++){
 const name="wly"+year%100;
 const pdf=read("swarm/"+(year===2026?"wly18":"jakim")+"/direct-"+name+".csv");
 assert.equal(createHash("sha256").update(pdf).digest("hex"),sources[name].digest);
 const federal=csv(pdf);
 for(const zone of ["WLY01","SGR01"]){
  const api=csv(read(year===2026?"0.5.0/additional/jakim/"+zone+"/2026.csv":"swarm/jakim/"+zone+"-"+year+".csv")).slice(1);
  const isKL=zone==="WLY01";
  const points=[...zones[zone].points,[2+38/60+5.1/3600,101+37/60+35.6/3600]].map(([latitude,longitude])=>({latitude,longitude}));
  const r={year,zone,supported:isKL||year!==2022,days:api.length,jplApi:[0,0,0,0],pyApi:[0,0,0,0],modelApi:[0,0,0,0],
   ...(isKL?{url:sources[name].url,modelPrint:[0,0,0,0],jplPrint:[0,0,0,0]}:{}),sameFloor:0,loss:0,gain:0};
  assert.equal(api.length,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
  assert.equal(api.length,federal.length);
  for(const [i,[date,,value]] of api.entries()){
   assert.equal(Date.parse(date),Date.UTC(year,0,i+1));
   assert.equal(date,federal[i][0]);
   const g=observations.get(date);
   const times=[0,1].map(k=>Math.min(g.west[k],g.south[k],g[isKL?"federal":"east"][k]));
   const [jpl,py]=times.map(Math.floor);
   const model=minute(calculateJakimZoneEvents({date,points}).sunrise.time);
   if(r.supported)assert.equal(model,minute(calculateJakimHistoricalZone({zone,date}).sunrise.time));
   r.sameFloor+=+(jpl===py);
   const target=minute(value),print=+federal[i][2];
   const score=(counts,t,ref)=>counts.forEach((v,n)=>counts[n]+=+(Math.abs(t-ref)<=n));
   score(r.jplApi,jpl,target);score(r.pyApi,py,target);score(r.modelApi,model,target);
   r.loss+=+(Math.abs(jpl-target)>1&&Math.abs(model-target)<=1);
   r.gain+=+(Math.abs(jpl-target)<=1&&Math.abs(model-target)>1);
   if(isKL){
    score(r.modelPrint,model,print);score(r.jplPrint,jpl,print);
    if(target!==print)report.conflicts.push({date,apiMinusPrint:target-print,modelMinusPrint:model-print,
       jplSeconds:+((times[0]-print)*60).toFixed(2),pySeconds:+((times[1]-print)*60).toFixed(2)});
   }
  }
  report.years.push(r);
  console.log(year,zone,r.days,r.modelApi[1],r.jplApi[1],r.pyApi[1],r.sameFloor,r.modelPrint?.[1],r.jplPrint?.[1]);
 }
}
console.log(report.conflicts);
writeFileSync(new URL("../site/calendar/review/kl-rise.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
