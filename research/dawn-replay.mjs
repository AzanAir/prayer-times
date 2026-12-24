// Offline only. Compare the last-dawn fraction without changing event coordinates.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {experimentalMinutes} from "../dist/turkey.js";
import {solar} from "./summer-trial.mjs";

export const variants=["base","rounded","earlier","previousSunset","midnight","mean","latitude","edgeRounded","edgeNorth","edgeSouth"];
const ratio=([f,r,,,s])=>(1440+f-s)/(1440+r-s);
function fraction(raw,index,lat,lon,start,mode){
  const current=raw[index].times;
  const previous=raw[index-1].times;
  switch(mode){
    case "base":return ratio(current);
    case "rounded":return ratio(current.map(v=>Math.round(v)+0));
    case "earlier":return ratio(previous);
    case "previousSunset":return ratio([current[0],current[1],0,0,previous[4]]);
    case "mean":return (ratio(current)+ratio(previous))/2;
    case "midnight":
    case "latitude":{
      const offset=mode==="midnight"?-lon/360:0;
      const latitude=mode==="latitude"?Math.round(lat*100)/100:lat;
      // Find the last physical dawn under the alternative convention.
      // Keep the production transition dates so we isolate the fraction.
      for(let i=index+2;i>=index-3;i--){
        const t=solar(start+i+offset,latitude,lon,16).times;
        if(Number.isFinite(t[0]))return ratio(t);
      }
      throw Error("No adjacent reference night");
    }
    default:throw Error(mode);
  }
}

// Mirror the production transition and verify the baseline minute by minute.
export function trial(raw,lat,lon,start,mode){
  // Change the dawn test and its reference fraction together. Keep the
  // daily solar events and the interpolation endpoints at the original point.
  const edgeLat={edgeRounded:Math.round(lat*100)/100,edgeNorth:lat+0.005,edgeSouth:lat-0.005}[mode];
  const edgeRaw=edgeLat===undefined?raw:raw.map((_,i)=>solar(start+i,edgeLat,lon,16));
  const first=edgeRaw.findIndex(r=>!Number.isFinite(r.times[0]));
  assert(first>1);
  let last=first;
  while(edgeRaw[last+1]&&!Number.isFinite(edgeRaw[last+1].times[0]))last++;
  const rows=raw.map(r=>r.times.slice());
  const divisor=48/fraction(edgeRaw,first-1,lat,lon,start,edgeRaw===raw?mode:"base");
  const estimate=t=>{
    t[1]=Math.max(t[1],t[2]-570);
    t[4]=Math.min(t[4],t[2]+570);
    const unit=(1440+t[1]-t[4])/divisor;
    t[0]=t[1]-18*unit;
    t[5]=t[4]+16*unit;
    return t;
  };
  const bounds=estimate(rows[Date.UTC(new Date(start*86400000).getUTCFullYear(),5,21)/86400000-start].slice());
  for(const t of rows){
    t[1]=Math.min(t[1],t[2]-150);
    t[4]=Math.max(t[4],t[2]+150);
  }
  for(let i=first;i<=last;i++){
    const t=estimate(rows[i]);
    if(lat>=60){
      for(const k of [0,1])t[k]=Math.max(t[k],bounds[k]);
      for(const k of [4,5])t[k]=Math.min(t[k],bounds[k]);
    }
  }
  for(const k of [0,5])for(const direction of [-1,1]){
    const edge=direction<0?first:last,anchor=rows[edge][k],sign=k===0?1:-1;
    let end=edge;
    while(raw[end]&&!(sign*(raw[end].times[k]-anchor)>=20))end+=direction;
    assert(raw[end]);
    const span=Math.abs(end-edge)-1;
    for(let n=1;n<=span;n++)rows[edge+n*direction][k]=anchor+sign*20*(n/span);
  }
  return rows.map(t=>t.map(v=>Math.round(v)+0));
}

export function replay(catalog,inputs){
  const start=Date.UTC(2027,0,1)/86400000;
  const north=new Set(catalog.filter(r=>r.latitude>=45).map(r=>r.countryCode));
  const seen=new Set(),results=[];
  const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
  for(const {id,days} of inputs){
    assert(!seen.has(id));seen.add(id);
    const {latitude:lat,longitude:lon,countryCode:cc,timezone}=catalog.find(r=>r.id===id);
    assert.equal(days.length,365);
    if(!north.has(cc)||lat<48)continue;
    const raw=days.map((_,i)=>solar(start+i,lat,lon,16));
    if(!raw.some(r=>!Number.isFinite(r.times[0])))continue;
    const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
    const reference=days.map(([date,...obs],i)=>{
      assert.equal(date,new Date((start+i)*86400000).toISOString().slice(0,10));
      assert.equal(obs.length,6);
      return obs.map(s=>{assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/);return minutes(s)});
    });
    const output={id,cc};
    const baseline=raw.map((_,i)=>experimentalMinutes(start+i,lat,lon,false).map(m=>m-(start+i)*1440));
    for(const mode of variants){
      const schedule=trial(raw,lat,lon,start,mode);
      if(mode==="base")assert.deepEqual(schedule,baseline,id);
      let exact=0,miss=0,max=0,prev=-Infinity;
      for(const [i,t] of schedule.entries())for(const [k,v] of t.entries()){
        const utc=(start+i)*1440+v;
        assert(utc>prev,id);prev=utc;
        if(k!==0&&k!==5){assert.equal(v,baseline[i][k]);continue}
        const d=Math.abs((minutes(fmt.format(utc*60000))-reference[i][k]+2160)%1440-720);
        exact+=+(d===0);miss+=+(d>1);max=Math.max(max,d);
      }
      output[mode]={exact,miss,max};
    }
    results.push(output);
  }
  return results;
}

if(process.argv[1]?.endsWith("/dawn-replay.mjs")){
  const read=file=>JSON.parse(readFileSync(file,"utf8"));
  const {byCode}=runInNewContext(readFileSync(new URL("../site/coverage.js",import.meta.url),"utf8")+"\ncontinentData");
  const results=replay(read(process.argv[2]),process.argv.slice(3).flatMap(read));
  for(const r of results)console.log(JSON.stringify({...r,region:byCode[r.cc]}));
}
