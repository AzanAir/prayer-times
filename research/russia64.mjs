// Fixed grid, chosen before scoring: every bearing on each ring, never select a best point.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {missingModelDawn,experimentalMinutes} from "../dist/turkey.js";
import {calendarPoint} from "./calendar-point.mjs";
const distances=[1,2.5,5],bearings=[0,45,90,135,180,225,270,315];
const thresholds=[0,1,3],keys=["fajr","isha"],radius=6371;
const read=p=>JSON.parse(readFileSync(p));
const bytes=readFileSync("test-data/private/swarm/paired6/diyanet-2027.json");
const hash=b=>createHash("sha256").update(b).digest("hex");
assert.equal(hash(bytes),"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const archive=JSON.parse(bytes);
const points=new Map(read("../location-catalog/locations.json").map(p=>[p.id,p]));
const review="site/calendar/review/";
const revised=new Set(read(review+"annual-clock-refresh.json").sites.map(s=>s.id));
const verified=new Set(read(review+"verified-clocks.json").sites.map(s=>s.id));
const reference=read(review+"world62-3.json");
const rad=Math.PI/180;
function destination(p,km,bearing){
 const a=p.latitude*rad,b=p.longitude*rad,t=bearing*rad,d=km/radius;
 const lat=Math.asin(Math.sin(a)*Math.cos(d)+Math.cos(a)*Math.sin(d)*Math.cos(t));
 const lon=b+Math.atan2(Math.sin(t)*Math.sin(d)*Math.cos(a),Math.cos(d)-Math.sin(a)*Math.sin(lat));
 return {...p,latitude:lat/rad,longitude:lon/rad};
}
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const error=(a,b)=>Math.abs((a-b+2160)%1440-720);
const zero=()=>thresholds.map(()=>0);
const rows=[];
for(const [archiveId,entry] of Object.entries(archive).sort(([a],[b])=>a.localeCompare(b,"en"))){
 if(points.get(archiveId).countryCode!=="RU")continue;
 // Resolve Kirovsk before the latitude filter. This is a label, never a request.
 const p=calendarPoint(points,{id:archiveId,url:archiveId==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":entry.url});
 if(p.latitude<48||p.latitude>=60)continue;
 const id=archiveId==="NMV5Q"?"Kirovsk-Leningrad":archiveId;
 assert.ok(!verified.has(archiveId));
 const days=entry[revised.has(archiveId)?"current":"old"];
 assert.equal(days.length,365);
 const firstMissing=q=>days.findIndex(([date])=>missingModelDawn(Date.parse(date)/86400000,q.latitude,q.longitude));
 const initial=firstMissing(p);
 const predictions=createHash("sha256");
 const series=q=>days.map(([date],i)=>{
  assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
  const result=calc({...q,date,diyanetProfile:"world",polar:"seasonal"});
  const values=keys.map(k=>result[k].utcMinute);
  predictions.update(JSON.stringify(values));
  return values;
 });
 const base=series(p);
 const metadata=days.map(([date,fajr,,,,,isha],i)=>{
  const day=Date.parse(date)/86400000;
  const sun=missingModelDawn(day,p.latitude,p.longitude)?null:experimentalMinutes(day,p.latitude,p.longitude,false,"solar-16");
  const e=calc({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const local=[minute(e.fajr.time),minute(e.isha.time)];
  const target=[minute(fajr),minute(isha)];
  return {local,target,allowed:[base[i][0]!==sun?.[0],base[i][1]!==sun?.[5]],prior:target.map((v,k)=>error(local[k],v))};
 });
 const hits=keys.map((_,k)=>thresholds.map(t=>metadata.filter(m=>m.prior[k]<=t).length));
 const prior=reference.exceptions.find(s=>s.id===id);
 if(prior)assert.deepEqual(hits.map(v=>v[2]),[prior.reviewed[0],prior.reviewed[5]]);
 else assert.ok(hits.every(v=>v[2]>=362));
 function compare(samples){
  const scores=keys.map(()=>({lost:zero(),gained:zero(),worse:0,changed:0}));
  for(const [i,{local,target,allowed,prior}] of metadata.entries()){
   for(const [k,s] of scores.entries()){
    if(!allowed[k])continue;
    const select=k===0?Math.min:Math.max;
    const shift=select(base[i][k],...samples.map(sample=>sample[i][k]))-base[i][k];
    const delta=error(local[k]+shift,target[k]);
    s.changed+=+(shift!==0);
    s.worse+=+(delta>prior[k]);
    for(const [j,t] of thresholds.entries()){
     s.lost[j]+=+(prior[k]<=t&&delta>t);
     s.gained[j]+=+(prior[k]>t&&delta<=t);
    }
   }
  }
  return scores;
 }
 const trials=[];
 for(const km of distances){
  const ring=[];
  for(const bearing of bearings){
   const q=destination(p,km,bearing);
   const other=series(q);
   ring.push(other);
   trials.push({km,bearing,dayShift:firstMissing(q)-initial,scores:compare([other])});
  }
  trials.push({km,bearing:"ring",scores:compare(ring)});
 }
 rows.push({id,city:p.city,latitude:p.latitude,longitude:p.longitude,timezone:p.timezone,heldOut:!["3PTX2","W4RQX"].includes(id),
  firstMissing:days[initial][0],hits,digest:predictions.digest("hex"),trials});
}
assert.equal(rows.length,8);
function summarize(cases){
 return {n:cases.length,regressions:thresholds.map((_,j)=>cases.filter(t=>t.scores.some(s=>s.lost[j])).length),
  lost:thresholds.map((_,j)=>cases.flatMap(t=>t.scores).reduce((n,s)=>n+s.lost[j],0)),
  gained:thresholds.map((_,j)=>cases.flatMap(t=>t.scores).reduce((n,s)=>n+s.gained[j],0)),
  larger:cases.filter(t=>t.scores.some(s=>s.worse)).length};
}
const groups=[];
for(const heldOut of [true,false]){
 const cohort=rows.filter(r=>r.heldOut===heldOut);
 for(const km of distances){
  const selected=cohort.flatMap(r=>r.trials.filter(t=>t.km===km));
  groups.push({heldOut,km,individual:summarize(selected.filter(r=>r.bearing!=="ring")),ring:summarize(selected.filter(r=>r.bearing==="ring"))});
 }
}
const data={year:2027,radius,distances,bearings,thresholds,keys,groups,rows};
writeFileSync(review+"russia64.json",JSON.stringify(data)+"\n");
for(const r of rows)console.log(r.id,JSON.stringify(summarize(r.trials.filter(t=>t.bearing!=="ring"))));
for(const g of groups)console.log(JSON.stringify(g));
