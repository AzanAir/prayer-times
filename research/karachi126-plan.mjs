import {writeFileSync as write,readFileSync as read} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import Solar from "../dist/vendor/adhan/SolarTime.js";
export const folder="test-data/private/swarm/karachi126/";
export const sources=[
 ["Faisalabad","sardarabad%28faisalabad%29","31:24:58","73:04:31",16,"210e8dd12f6e7b3f7ec952084689c1cc66cde096a471612b5670e02eb13d8c0c"],
 ["Gujranwala","gujranwala","32:08:59","74:11:30",20,"c28c14657d29d68784bf76dbcd21d45672a16d6806690c7cb470e1e899121693"],
 ["Lahore","lahore","31:32:40","74:21:02",28,"69dcaa7cd3b554e2389bd7a9d193ae868f72cf99b5b01bd69c310f70b54b9c1d"],
 ["Multan","multan","30:11:57","71:28:18",20,"235d5c1cd6220d0d8ef578a46afed62eec16afbde92f81134d620a2016b56e44"]
];
export const hash=b=>createHash("sha256").update(b).digest("hex");
export const degree=s=>s.split(":").reduce((v,n,i)=>v+Number(n)/60**i,0);
export function predict(latitude,longitude,margin,startYear=2010){
 const days={};
 for(let ms=Date.UTC(startYear,0,1);ms<Date.UTC(startYear+26,0,1);ms+=86400000){
  const date=new Date(ms),key=date.toISOString().slice(5,10);
  const t=new Solar(date,{latitude,longitude}).transit*3600+18000;
  (days[key]??=[]).push(t);
 }
 return Object.fromEntries(Object.keys(days).sort().map(k=>[k,Math.round((Math.max(...days[k])+margin)*1000)]));
}
if(import.meta.main){
 const plan=sources.map(([city,file,lat,lon,margin,sha256])=>{
  assert.equal(hash(read(folder+file+".pdf")),sha256);
  const pred=JSON.stringify(predict(degree(lat),degree(lon),margin));
  write(folder+file+".pred",pred,{flag:"wx"});
  return {city,file,lat,lon,margin,sha256,digest:hash(pred)};
 });
 write(folder+"plan.json",JSON.stringify(plan),{flag:"wx"});
 console.log(hash(JSON.stringify(plan)));
}
