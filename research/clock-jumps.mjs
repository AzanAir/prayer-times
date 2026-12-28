// Noon-to-noon changes only. A fixed hour error cancels, so do not score absolute accuracy here.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {offsetResolver} from "../dist/timezone.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const read=p=>JSON.parse(readFileSync(p));
import {calculateDiyanetEstimate} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const followup=[];
const records=read(process.argv[2]),offsets=read(process.argv[3]);
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const samples={},issues=[],runtime=[],seen=new Set();
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const bucket=()=>({pairs:0,changes:0,gaps:0,missed:0,unexpected:0,different:0});
assert.equal(Object.keys(records).length,750);
for(const [id,{old,current}] of Object.entries(records)){
 const p=calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":undefined});
 const zone=p.timezone,region=byCode[p.countryCode],civil=offsets[zone];
 assert.equal(civil.length,365);
 const resolve=offsetResolver(zone);
 const groups=["world",region].map(key=>samples[key]??={archive:bucket(),current:bucket()});
 if(["AX9N8","44QX8"].includes(id)){
  const {num,name,url,noon}=records[id];
  const make=()=>keys.map(()=>[365,0,0,0,0]);
  const archive=make(),annual=make(),groups={},revisions={};
  assert.equal(current.length,365);
  for(const [i,[date,...clocks]] of current.entries()){
   assert.equal(date,old[i][0]);
   const calc=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
   const shift=minute(clocks[2])-noon[i];
   const band=Math.round(shift/60)*60;
   assert.ok(Math.abs(shift-band)<=1);
   groups[band]=(groups[band]??0)+1;
   keys.forEach((key,j)=>{
    const original=minute(old[i][j+1]),fresh=minute(clocks[j]),value=minute(calc[key].time);
    const diff=(a,b)=>(a-b+2160)%1440-720;
    const change=diff(fresh,original);
    revisions[change]=(revisions[change]??0)+1;
    for(let n=0;n<=3;n++){
     archive[j][n+1]+=+(Math.abs(diff(value,original))<=n);
     annual[j][n+1]+=+(Math.abs(diff(value,fresh))<=n);
    }
   });
  }
  followup.push({id,num,name,url,groups,revisions,archive,annual});
 }
 for(const [snapshot,rows] of [["archive",old],["current",current??old]]){
  let prev;
  for(const [date,,,noon] of rows){
   const day=(Date.parse(date)-Date.UTC(2027,0,1))/86400000;
   assert.ok(Number.isInteger(day)&&day>=0&&day<365);
   const key=zone+"/"+date;
   if(!seen.has(key)){
    seen.add(key);
    const actual=resolve(Date.parse(date)/60000+720-civil[day]);
    if(actual!==civil[day])runtime.push({zone,date,actual,expected:civil[day]});
   }
   const time=minute(noon);
   if(prev){
    assert.ok(prev.day<day);
    if(day===prev.day+1){
     const delta=time-prev.time,expected=civil[day]-civil[day-1];
     const type=Math.abs(delta-expected)<=1?null:!expected?"unexpected":Math.abs(delta)<=1?"missed":"different";
     for(const g of groups){
      const b=g[snapshot];b.pairs++;b.changes+=+(expected!==0);
      if(type)b[type]++;
     }
     if(type)issues.push({snapshot,id,region,zone,date,delta,expected,type});
    }else for(const g of groups)g[snapshot].gaps++;
   }
   prev={day,time};
  }
 }
}
assert.equal(followup.length,2);
const previous=read(new URL("../site/calendar/review/annual-clock-refresh.json",import.meta.url));
const world=previous.summary.world.current.map((row,i)=>row.map((n,j)=>
 n+followup.reduce((sum,r)=>sum+r.annual[i][j]-r.archive[i][j],0)));
const data={world,followup,tzdb:"2026f",checked:seen.size,runtime,samples,issues};
console.log(samples.world,issues.length,runtime.length,seen.size);
console.log(issues.filter(r=>r.snapshot==="current").slice(0,24).map(v=>[v.id,v.zone,v.date,v.delta,v.expected]));
writeFileSync(new URL("../site/calendar/review/clock-jumps.json",import.meta.url),JSON.stringify(data,null,2)+"\n");
