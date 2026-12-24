// Reuse normalized 2027 study inputs. No fitted point enters the catalog.
// Fit only January and February. Evaluate March through December separately.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {solar,minimumNightDepth} from "./summer-trial.mjs";
import {experimentalMinutes} from "../dist/turkey.js";
const read=path=>JSON.parse(readFileSync(path,"utf8"));
const catalog=read(process.argv[2]);
const north=new Set(catalog.filter(r=>r.latitude>=45).map(r=>r.countryCode));
const clock=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const peak=minimumNightDepth(2027,0);
for(const year of [2026,2027,2028]){
  const depth=minimumNightDepth(year,0);
  for(const cutoff of [22.19,22.18]){
    const affected=catalog.filter(r=>north.has(r.countryCode)&&depth-r.latitude>cutoff&&depth-r.latitude<=22.20);
    console.log({year,cutoff,affected:affected.map(r=>r.id)});
  }
}
// Wider geographic diagnostic when a narrow fit terminates at the search boundary.
const wide=process.argv[3]==="--wide";
const radius=wide?6000:700,stepSize=wide?2:1;
const baselineCutoff=wide?22.18:22.20;
const seen=new Set();
for(const {id,days} of process.argv.slice(wide?4:3).flatMap(read)){
  assert(!seen.has(id));seen.add(id);
  const {latitude,longitude,countryCode,timezone}=catalog.find(r=>r.id===id);
  const northern=north.has(countryCode);
  const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  assert.equal(days.length,365);
  const rows=days.map(([date,...t],i)=>{
    assert.equal(date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
    assert.equal(t.length,6);
    const ms=Date.parse(date);
    t.forEach(s=>assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/));
    const offset=clock(fmt.format(ms+43200000))-720;
    return [ms/86400000,t.map(s=>clock(s)-offset)];
  });
  function score(lat,lon,cutoff,from){
    const profile=!northern?"solar-17":peak-lat>cutoff?"solar-16":"seasonal-16";
    const errors=rows.slice(from).flatMap(([day,v])=>
      experimentalMinutes(day,lat,lon,false,profile).map((w,k)=>Math.abs(w-day*1440-v[k])));
    return [errors.filter(x=>x===0).length,errors.filter(x=>x>1).length,Math.max(...errors)];
  }
  const scores=[22.20,22.19,22.18].map(c=>score(latitude,longitude,c,0));
  const winter=[];
  for(const slots of [[1,2,4],[0,1,2,3,4,5]]){
    let best=Infinity,point;
    for(let i=-radius;i<=radius;i+=stepSize){
      const lat=(Math.round(latitude*10000)+i)/10000;
      const shifts=[];
      for(const [day,v] of rows.slice(0,59)){
        const t=solar(day,lat,0,northern?16:17).times;
        for(const k of slots)shifts.push(t[k]-v[k]);
      }
      const offset=shifts.reduce((a,b)=>a+b)/shifts.length;
      const error=shifts.reduce((a,b)=>a+(b-offset)**2,0);
      if(error<best){best=error;point=[lat,offset/4]}
    }
    winter.push([point,...score(...point,baselineCutoff,59)]);
  }
  // Diagnostic perturbations only. Never select a point from summer scores.
  const dawnCheck=[0,0.004].map(step=>{
    const lat=latitude+step;
    const first=rows.find(([day])=>!Number.isFinite(solar(day,lat,longitude,16).times[0]));
    return [first?new Date(first[0]*86400000).toISOString().slice(0,10):null,...score(lat,longitude,baselineCutoff,0)];
  });
  const [fitLat,fitLon]=winter[1][0];
  const fitCheck=wide?[0,0.003].map(step=>{
    const lat=fitLat+step;
    const first=rows.find(([day])=>!Number.isFinite(solar(day,lat,fitLon,16).times[0]));
    return [first?new Date(first[0]*86400000).toISOString().slice(0,10):null,...score(lat,fitLon,baselineCutoff,59)];
  }):undefined;
  console.log(JSON.stringify({id,latitude,longitude,scores,baseline:score(latitude,longitude,baselineCutoff,59),winter,dawnCheck,fitCheck}));
}
