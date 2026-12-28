// Fixed geographic hypotheses. Raw map coordinates are for sensitivity only.
import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {experimentalMinutes} from "../dist/turkey.js";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {inverse} from "./reference-distance.mjs";
const file=read("test-data/private/swarm/px39/360300.json");
const hash=createHash("sha256").update(file).digest("hex");
assert.equal(hash,"440851b6fe49c377942d822320949d9ceb7a8046bd9228429f47249521a48d14");
const districts=JSON.parse(file).features;
assert.deepEqual(districts.map(f=>f.properties.adcode),[360302,360313,360321,360322,360323]);
const catalog=JSON.parse(read("../location-catalog/locations.json")).find(r=>r.id==="SXHWY");
const {url,days}=JSON.parse(read("../backend/.local/annual103/prior184.json")).find(r=>r.id===catalog.id);
assert.equal(url,"https://namazvakitleri.diyanet.gov.tr/en-US/12533/pingxiang-jiangxi-prayer-times");
assert.equal(days.length,365);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dates=days.map(([date,...clocks],i)=>{
 const day=Date.parse(date)/86400000;
 assert.equal(day,Date.UTC(2027,0,i+1)/86400000);
 assert.equal(clocks.length,6);
 return {date,day,ref:clocks.map(t=>day*1440+parseInt(t)*60+Number(t.slice(-2))-480)};
});
function stats([longitude,latitude],verify=false){
 const exact=keys.map(()=>0),within=keys.map(()=>0);
 for(const {date,day,ref} of dates){
  const times=experimentalMinutes(day,latitude,longitude,false,"solar-16");
  if(verify){
   const api=calculateDiyanetEstimate({...catalog,latitude,longitude,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
   assert.deepEqual(times,keys.map(k=>api[k].utcMinute));
  }
  for(let i=0;i<6;i++){
   const delta=Math.abs(times[i]-ref[i]);
   exact[i]+=+(delta===0);within[i]+=+(delta<=1);
  }
 }
 return {exact,within};
}
function inside([x,y],ring){
 let hit=false;
 for(let i=1;i<ring.length;i++){
  const [a,b]=ring[i-1],[c,d]=ring[i];
  if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))hit=!hit;
 }
 return hit;
}
const passing=[];
const study={hash,step:0.005,keys,locations:[],districts:[]};
const city=[catalog.longitude,catalog.latitude],west=[113+35/60,city[1]],fit=[113.38,27.634];
const sum=a=>a.reduce((s,n)=>s+n,0);
for(const f of districts){
 const {name,adcode,center}=f.properties;
 assert.equal(f.properties.parent.adcode,360300);
 assert.equal(f.geometry.type,"MultiPolygon");
 const [[ring]]=f.geometry.coordinates;
 assert.deepEqual(f.geometry.coordinates,[[ring]]);
 assert.deepEqual(ring[0],ring.at(-1));
 const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]);
 const xMin=Math.min(...xs),xMax=Math.max(...xs),yMin=Math.min(...ys),yMax=Math.max(...ys);
 const entry={name,adcode,xMin,xMax,center:stats(center,true),samples:0,passes:0,bestMinimum:0,bestExact:0};
 for(const [label,p] of Object.entries({city,west,fit}))if(inside(p,ring))study.locations.push({label,adcode});
 for(let i=Math.ceil(xMin*200);i<=xMax*200;i++)for(let j=Math.ceil(yMin*200);j<=yMax*200;j++){
  const q=[i/200,j/200];
  if(!inside(q,ring))continue;
  const {within,exact}=stats(q);
  entry.samples++;
  const min=Math.min(...within);
  if(min>=362){
   entry.passes++;
   passing.push({q,km:inverse([...city].reverse(),[...q].reverse(),true).km});
   assert.deepEqual(stats(q,true),{within,exact});
  }
  entry.bestMinimum=Math.max(entry.bestMinimum,min);
  entry.bestExact=Math.max(entry.bestExact,sum(exact));
 }
 study.districts.push(entry);
 console.log(name,entry.samples,entry.passes,entry.bestMinimum,entry.bestExact,entry.center.within);
}
const previous=JSON.parse(read("site/calendar/review/pingxiang.json"));
for(const [i,p] of [city,west,fit].entries()){
 const {within,exact}=stats(p,true);
 assert.deepEqual(previous[i].events,within.map((n,k)=>[365,exact[k],n]));
}
const x=study.districts[0].xMin-0.01;
const late=dates.map(({day,ref})=>experimentalMinutes(day,city[1],x,false,"solar-16")[2]-ref[2]);
assert.ok(late.every(v=>v<0));
study.limit={longitude:x,within:late.filter(v=>v>=-1).length};
study.nearestKm=Number(Math.min(...passing.map(p=>p.km)).toFixed(2));
console.log(study.locations,study.limit,study.nearestKm);
writeFileSync("site/calendar/review/pingxiang-map.json",JSON.stringify(study,null,2)+"\n");
