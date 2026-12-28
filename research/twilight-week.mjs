// Retrospective forecast. The first seven dates never enter test counts.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate,calculateDiyanetWeekTrial} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
const read=p=>JSON.parse(readFileSync(p));
const dir=new URL("../site/calendar/review/",import.meta.url);
const {edges}=read(new URL("last-dawn-jpl.json",dir));
const archive=read(process.argv[2]),sources=read(process.argv[3]);
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const gap=(a,b)=>(a-b+2160)%1440-720;
const elapsed=(a,b)=>(a-b+1440)%1440;
const spans=t=>[elapsed(t[1],t[0]),elapsed(t[5],t[4])];
const median=v=>v.slice().sort((a,b)=>a-b)[Math.floor(v.length/2)];
const date=i=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
const counters=()=>[0,1].map(()=>({base:[0,0,0,0],trial:[0,0,0,0],gain:[0,0,0,0],loss:[0,0,0,0]}));
const bucket=()=>({sites:0,trained:0,changed:0,days:0,missing:0,durations:counters(),clocks:counters()});
function replay(skip,bounded){
const groups={},selected={},modified=[],excluded=[];
function score(hist,a,b){
 for(let n=0;n<4;n++){
  const prior=Math.abs(a)<=n,after=Math.abs(b)<=n;
  hist.base[n]+=+prior;hist.trial[n]+=+after;
  hist.gain[n]+=+(!prior&&after);hist.loss[n]+=+(prior&&!after);
 }
}
for(const {id,region,baseline:[start,last]} of edges){
 const first=start+skip;
 if(first+7>last){excluded.push(id);continue;}
 const record=archive[id];
 const point=calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":record.url});
 const refs=new Map((record.current??record.old).map(([d,...v])=>[d,v.map(minute)]));
 const site={...bucket(),id,region,start:date(first),test:date(first+7),end:date(last)};
 if(sources[id])selected[id]=site;
 const targets=[site,...["world",region].map(k=>groups[k]??=bucket())];
 for(const t of targets)t.sites++;
 function day(index){
  const d=date(index),ref=refs.get(d);
  if(!ref)return null;
  const times=calculateDiyanetEstimate({...point,date:d,diyanetProfile:"world",polar:"seasonal"});
  const base=keys.map(k=>minute(times[k].time));
  const night=elapsed(base[1],base[4]);
  const diff=spans(ref).map((v,i)=>v-spans(base)[i]);
  return {ref,base,diff,night,times};
 }
 const week=Array.from({length:7},(_,i)=>day(first+i));
 if(week.includes(null)){
  for(const t of targets)t.missing+=last-first-6;
  continue;
 }
 const observations=week.map(({ref},i)=>{
  const clock=k=>String(Math.floor(ref[k]/60)).padStart(2,"0")+":"+String(ref[k]%60).padStart(2,"0");
  return {date:date(first+i),fajr:clock(0),sunrise:clock(1),maghrib:clock(4),isha:clock(5)};
 });
 const scale=median(week.map(d=>d.night));
 const original=[0,1].map(i=>median(week.map(d=>d.diff[i]*scale/d.night)));
 const bounds=[0,5].map((k,j)=>median(week.map(({base,ref,night})=>(j?-1:1)*gap(base[k],ref[k])*scale/night)));
 const shift=!bounded?original:original.map((v,j)=>v*bounds[j]>0?Math.sign(v)*Math.min(Math.abs(v),Math.abs(bounds[j])):0);
 site.shift=shift;
 // Only act if both durations err in the same direction by at least two minutes.
 const active=shift[0]*shift[1]>0&&shift.every(v=>Math.abs(v)>=2);
 if(active)modified.push(id);
 if(active)selected[id]=site;
 for(const t of targets){
  t.trained++;
  t.changed+=+active;
 }
 for(let i=first+7;i<=last;i++){
  const row=day(i);
  if(!row){for(const t of targets)t.missing++;continue;}
  const {base,ref,diff,night}=row;
  const correction=shift.map(v=>active?Math.round(v*night/scale):0);
  if(bounded){
   const actual=calculateDiyanetWeekTrial({...point,date:date(i),observations});
   for(const k of keys.slice(1,5))assert.deepEqual(actual[k],row.times[k]);
   for(const k of ["imsak","fajr","isha"]){
    const delta=k==="isha"?correction[1]:-correction[0];
    assert.equal(actual[k].utcMinute,row.times[k].utcMinute+delta);
    assert.equal(gap(minute(actual[k].time),minute(row.times[k].time)),delta || 0);
   }
  }
  for(const t of targets){
   t.days++;
   for(const [j,k] of [0,5].entries()){
    const predicted=base[k]+(j?1:-1)*correction[j];
    score(t.durations[j],diff[j],diff[j]-correction[j]);
    score(t.clocks[j],gap(base[k],ref[k]),gap(predicted,ref[k]));
   }
  }
 }
}
assert.equal(groups.world.sites+excluded.length,223);
return {skip,bounded,groups,selected,modified,excluded};
}
const trials=[replay(0,false),...[0,7,14,21].map(i=>replay(i,true))];
for(const {skip,bounded,groups,modified} of trials){
 const g=groups.world;
 console.log(skip,bounded,g.days,g.missing,g.sites,g.trained,modified.length,g.clocks.map(c=>[c.gain,c.loss]));
}
writeFileSync(new URL("twilight-week.json",dir),JSON.stringify({sources,trials})+"\n");
