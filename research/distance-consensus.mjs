// Retrospective only. No timetable values enter the choice of a candidate minute.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {missingModelDawn} from "../dist/turkey.js";
import {inverse} from "./reference-distance.mjs";
const json=p=>JSON.parse(read(p));
const get=p=>json("site/calendar/review/"+p+".json");
const dir="test-data/private/swarm/";
const raw=read(dir+"paired6/diyanet-2027.json");
assert.equal(createHash("sha256").update(raw).digest("hex"),"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const archive=JSON.parse(raw);
const points=json("../location-catalog/locations.json");
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const gap=(a,b)=>Math.abs((a-b+2160)%1440-720);
const empty=()=>keys.map(()=>[0,0,0,0]);
const stats=()=>({hits:empty(),gain:empty(),loss:empty()});
const source=json(dir+"asia24/report.json");
const rad=Math.PI/180;
function project([lat,lon],km,bearing){
 const a=lat*rad,b=lon*rad,d=km/6371,t=bearing*rad;
 const y=Math.asin(Math.sin(a)*Math.cos(d)+Math.cos(a)*Math.sin(d)*Math.cos(t));
 return [y/rad,(b+Math.atan2(Math.sin(t)*Math.sin(d)*Math.cos(a),Math.cos(d)-Math.sin(a)*Math.sin(y)))/rad];
}
const sites=[];
for(const {id,region,origin,wanted,bearing,cases} of source.rows){
 const p=points.find(p=>p.id===id);
 assert.deepEqual(origin,[p.latitude,p.longitude]);
 const detail=json("../backend/.local/docs-next/detail-"+get("table-points").find(s=>s.id===id).key+".json");
 assert.equal(+detail.geographicQiblaAngle,bearing);
 assert.equal(+detail.distanceToKaaba,wanted);
 const rows=revised.has(id)?archive[id].current:archive[id].old;
 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 assert.equal(rows.length,365);
 const v=inverse(origin);
 const deltas=[v.km-wanted,inverse(origin,undefined,true).km-wanted];
 const move=Math.sign(deltas[0])*Math.max(0,Math.min(...deltas.map(Math.abs))-1);
 const lat=origin[0]*rad,k=21.4225*rad;
 const lon=39.8262+Math.sign(origin[1]-39.8262)*Math.acos((Math.cos(wanted/6371)-Math.sin(lat)*Math.sin(k))/(Math.cos(lat)*Math.cos(k)))/rad;
 const candidates=[project(origin,deltas[0],v.angle),[origin[0],lon],project(origin,move,v.angle)];
 for(const q of candidates.slice(0,2))assert.ok(Math.abs(inverse(q).km-wanted)<1e-5);
 const season=q=>rows.map(([date])=>+missingModelDawn(Date.parse(date)/86400000,...q)).join("");
 const initial=season(origin);

 const eligible=deltas[0]*deltas[1]>0&&deltas.every(v=>Math.abs(v)>1)&&candidates.every(q=>
   [false,true].every(m=>Math.floor(inverse(q,undefined,m).angle)===bearing)&&season(q)===initial);
 const unstableYears=[];
 if(eligible)for(let y=2025;y<=2036;y++){
  for(let d=Date.UTC(y,0,1)/86400000;d<Date.UTC(y+1,0,1)/86400000;d++){
   const ref=missingModelDawn(d,...origin);
   if(candidates.some(q=>missingModelDawn(d,...q)!==ref)){unstableYears.push(y);break}
  }
 }
 const local=[];
 const yearsOverOne=[];
 if(eligible&&!unstableYears.length)for(let y=2025;y<=2036;y++){
  for(let ms=Date.UTC(y,0,1);ms<Date.UTC(y+1,0,1);ms+=86400000){
   const date=new Date(ms).toISOString().slice(0,10);
   const getEvents=([latitude,longitude])=>calc({...p,latitude,longitude,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
   const ref=getEvents(origin);
   if(candidates.some(q=>{
    const alt=getEvents(q);
    return keys.some(k=>Math.abs(alt[k].utcMinute-ref[k].utcMinute)>1);
   })){yearsOverOne.push(y);break}
  }
 }
 const run=([latitude,longitude])=>rows.map(([date],i)=>{
  assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
  const e=calc({...p,latitude,longitude,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
  if(latitude===origin[0]&&longitude===origin[1])local.push(keys.map(k=>minute(e[k].time)));
  return keys.map(k=>e[k].utcMinute);
 });
 const base=run(origin),trials=eligible?candidates.map(run):[];
 const maxShift=eligible?Math.max(...trials.flatMap(t=>t.flatMap((day,i)=>day.map((v,j)=>Math.abs(v-base[i][j]))))):0;
 const stable=eligible&&!unstableYears.length&&!yearsOverOne.length;
 const site={id,region,eligible,maxShift,unstableYears,yearsOverOne,stable,base:stats(),consensus:stats(),bounded:stats()};
 for(const [i,[date,...clocks]] of rows.entries()){
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  for(const [j,t] of base[i].entries()){
   const same=eligible&&trials.every(a=>a[i][j]===trials[0][i][j]);
   const v=same?trials[0][i][j]:t;
   const ref=minute(clocks[j])-shift;
   const before=gap(local[i][j],ref);
   for(const [key,value] of [["base",t],["consensus",v],["bounded",stable?v:t]]){
    const after=gap((local[i][j]+value-t+1440)%1440,ref);
    for(let n=0;n<4;n++){
     site[key].hits[j][n]+=+(after<=n);
     site[key].gain[j][n]+=+(after<=n&&before>n);
     site[key].loss[j][n]+=+(after>n&&before<=n);
    }
   }
  }
 }
 for(const [j,key] of keys.entries()){
  const counts=cases.projected.stats.map(s=>s.count[j]-s.gain[j]+s.loss[j]);
  assert.deepEqual(site.base.hits[j],counts,id+key);
 }
 sites.push(site);
}
assert.equal(sites.length,13);
const sum=(s,k,f,n)=>s[k][f].reduce((a,c)=>a+c[n],0);
for(const s of sites)if(s.eligible)console.log(s.id,s.unstableYears,s.yearsOverOne,s.maxShift,...["consensus","bounded"].map(k=>[0,1].map(n=>[sum(s,k,"gain",n),sum(s,k,"loss",n)])));
writeFileSync("site/calendar/review/distance-consensus.json",JSON.stringify({keys,sites})+"\n");
