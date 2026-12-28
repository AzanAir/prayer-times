import {twilightCrossing} from "../dist/dawn-crossing.js";
// node research/southern-twilight.mjs <CSV from southern-solar.py> <CSV from southern-jpl.py DE421.bsp>
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {solar} from "./summer-trial.mjs";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const points=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const cities=[],diagnostics={},borderline=[];
const jpl=new Map(readFileSync(process.argv[3],"utf8").trim().split(/\r?\n/).map(line=>{
 const [id,date,fajr,isha]=line.split(",");
 return [id+date,[fajr,isha]];
}));
const records=readFileSync(process.argv[2],"utf8").trim().split(/\r?\n/).map(line=>line.split(","));
for(const p of points.filter(p=>p.latitude< -48)){
 const city={id:p.id,name:p.city.split(" · ")[0],missing:{},localIsha:0,jplAvailable:[0,0],jplWithin3:[0,0],uncertain:[0,0],available:events.map(()=>0),
   within3:events.map(()=>0),proxyWithin3:events.map(()=>0),filledWithCrossing:[0,0]};
 cities.push(city);
 const prev={},cache=new Map();
 let day=Date.UTC(2025,0,1)/86400000;
 for(const [id,date,...values] of records.filter(r=>r[0]===p.id)){
  assert.equal(day,Date.parse(date)/86400000);
  const local=(d,lat=p.latitude)=>solar(d,lat,p.longitude,17).times;
  const raw=local(day);
  function run(opts={}){
   const times=calc({...p,date,diyanetProfile:"world",polar:"seasonal",...opts});
   return events.map(e=>times[e].utcMinute-day*1440);
  }
  let base;
  try {base=run()}catch(e){assert.equal(e.message,"local_prayer_unresolved")}
  const trial=run({diyanetSouthernTwilight:"last-dawn"}),proxy=run({polar:"nearest-latitude"});
  const variants={trial,proxy};
  if(base)assert.deepEqual(trial,base);
  else{
   const year=date.slice(0,4);
   city.missing[year]=(city.missing[year]||0)+1;
   for(const i of [0,5]){
    const {crossing,status}=twilightCrossing(day,p.latitude,p.longitude,i?"isha":"fajr");
    city.uncertain[+!!i]+=+(status==="uncertain");
    const index=+!!i;
    const value=jpl.get(id+date)[index];
    if(value){
     city.jplAvailable[index]++;
     city.jplWithin3[index]+=+(crossing!==null&&Math.abs(trial[i]-Math.round(+value))<=3);
    }
    if(status==="uncertain")borderline.push({id,date,event:events[i],pyephem:values[i]||null,jpl:value||null});
    raw[i]=crossing===null?NaN:crossing-day*1440;
   }
   city.localIsha+=+Number.isFinite(raw[5]);
   assert.equal(values.length,6);
   raw.forEach((v,i)=>{
    if(Number.isFinite(v))assert.equal(Math.round(v),trial[i]);
    if(!values[i])return;
    if(!Number.isFinite(v))city.filledWithCrossing[+!!i]++;
    city.available[i]++;
    city.within3[i]+=+(Math.abs(trial[i]-Math.round(+values[i]))<=3);
    city.proxyWithin3[i]+=+(Math.abs(proxy[i]-Math.round(+values[i]))<=3);
   });
  }
  for(const key of ["separate","shared","interpolate",5,10,15,20,999]){
   const t=[...raw];
   if(!base){
    function edge(i,step){
     for(let k=1;k<=183;k++){
      const d=day+step*k;
      const row=local(d);
      if(!Number.isFinite(row[0])){
       const key=d+":"+i;
       if(!cache.has(key))cache.set(key,twilightCrossing(d,p.latitude,p.longitude,i?"isha":"fajr").crossing);
       const value=cache.get(key);
       row[i]=value===null?NaN:value-d*1440;
      }
      if(Number.isFinite(row[i]))return {k,row};
     }
     throw Error(date);
    }
    const last=edge(0,-1).row;
    const third=(1440+t[1]-t[4])*(1440+last[0]-last[4])/(1440+last[1]-last[4])/3;
    for(const i of [0,5]){
     if(Number.isFinite(t[i]))continue;
     if(typeof key==="string"&&key!=="interpolate"){
      for(let n=1;n<100;n++){
       const q=local(day,p.latitude+n*(key==="shared"?1:0.1));
       if(Number.isFinite(q[key==="shared"?0:i])){t[i]=q[i];break}
      }
     }else{
      const a=edge(i,-1),b=edge(i,1);
      const shift=e=>t[2]+e.row[i]-e.row[2];
      if(key==="interpolate")t[i]=(shift(a)*b.k+shift(b)*a.k)/(a.k+b.k);
      else t[i]=i?Math.max(t[4]+third,shift(a)-key*a.k,shift(b)-key*b.k):
       Math.min(t[1]-third*18/17,shift(a)+key*a.k,shift(b)+key*b.k);
     }
    }
   }
   variants[key]=base||t.map(Math.round);
  }
  assert.deepEqual(variants[15],trial);
  for(const [key,row] of Object.entries(variants)){
   const stats=diagnostics[key]??={minimumGap:1440,maxJump:[0,0],over20:0};
   assert(row.every((v,i)=>Number.isInteger(v)&&(!i||v>row[i-1])));
   if(prev[key]){
    stats.minimumGap=Math.min(stats.minimumGap,1440+row[0]-prev[key][5]);
    for(const i of [0,5]){
     const move=Math.abs(row[i]-prev[key][i]);
     stats.maxJump[+!!i]=Math.max(stats.maxJump[+!!i],move);
     stats.over20+=+(move>20);
    }
   }
   prev[key]=row;
  }
  day++;
 }
 assert.equal(day,Date.UTC(2029,0,1)/86400000);
}
writeFileSync(new URL("../site/calendar/review/southern-twilight.json",import.meta.url),
 JSON.stringify({events,cities,diagnostics,borderline,officialComparisons:0},null,2)+"\n");
