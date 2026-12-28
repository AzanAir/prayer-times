// Isolate the dawn in the seasonal fraction. Do not edit any transition dates or daily solar clocks.
import {readFileSync,writeFileSync,mkdtempSync,cpSync,rmSync} from "node:fs";
import assert from "node:assert/strict";
import {tmpdir} from "node:os";
import {pathToFileURL} from "node:url";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
import {calculateDiyanetEstimate} from "../dist/index.js";
const read=p=>JSON.parse(readFileSync(p));
const [archive,{sites},ephem]=process.argv.slice(2).map(read);
const dir=new URL("../site/calendar/review/",import.meta.url);
const {edges}=read(new URL("last-dawn-jpl.json",dir));
const {summary,events}=read(new URL("annual-clock-refresh.json",dir));
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const points=Object.entries(archive).map(([id,{url,current,old}])=>({id,days:current??old,
 p:calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":url})}));
const count=()=>({changed:0,loss:[0,0,0,0],gain:[0,0,0,0]});
const counts=()=>[count(),count()];
const totals=events.map(()=>[0,0,0,0,0]);
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
const dist=d=>Math.abs((d+2160)%1440-720);
const folder=mkdtempSync(tmpdir()+"/fraction-");
try{
 const trials=[];
 for(const mode of ["jpl","ephem","earlier"]){
  const patch={};
  for(const {id,baseline,actual,margins} of edges){
   if(baseline[0]!==actual[0])continue;
   assert.deepEqual(sites[id].actual,actual);
   assert.deepEqual(sites[id].margins,margins);
   const {p}=points.find(r=>r.id===id);
   const time=(mode==="ephem"?ephem[id]:sites[id]).crossings[0];
   assert.ok(Number.isFinite(time)&&Math.abs(sites[id].crossings[0]-ephem[id].crossings[0])<1/60);
   patch[p.latitude+","+p.longitude]=[baseline[0]-1,time];
  }
  assert.equal(Object.keys(patch).length,190);
  const target=folder+"/"+mode;
  cpSync(new URL("../dist/",import.meta.url),target,{recursive:true});
  writeFileSync(target+"/package.json",'{"type":"module"}');
  const src=readFileSync(target+"/turkey.js","utf8");
  const needle="const [fajr, rise, , , set] = raw[reference].times;";
  assert.equal(src.split(needle).length,2);
  writeFileSync(target+"/turkey.js","const patch="+JSON.stringify(patch)+";\n"+src.replace(needle,`
   const v=patch[lat+","+lon];
   if(v&&year===2027&&v[0]!==reference)throw Error("reference date");
   const [fajr,rise,,,set]=v&&year===2027?${mode==="earlier"?"raw[reference-1].times":"[v[1],...raw[reference].times.slice(1)]"}:raw[reference].times;
  `));
  const {calculateDiyanetEstimate:calc}=await import(pathToFileURL(target+"/index.js"));
  trials.push({mode,calc,world:counts(),AS:counts(),OC:counts(),sites:{}});
 }
 for(const {p,id,days} of points){
  const region=byCode[p.countryCode];
  for(const [date,...clocks] of days){
   const o={...p,date,diyanetProfile:"world",polar:"seasonal"};
   const base=calculateDiyanetEstimate(o);
   const errors=events.map((key,i)=>dist(minute(base[key].time)-minute(clocks[i])));
   errors.forEach((v,i)=>{
    totals[i][0]++;
    for(let k=0;k<=3;k++)totals[i][k+1]+=+(v<=k);
   });
   for(const t of trials){
    const row=t.calc(o);
    for(const [i,key] of events.entries()){
     if(row[key].utcMinute===base[key].utcMinute)continue;
     assert.ok(i===0||i===5);
     const a=errors[i],b=dist(minute(row[key].time)-minute(clocks[i]));
     for(const pair of [t.world,t[region],t.sites[id]??=counts()]){
      if(!pair)continue;
      const r=pair[i===0?0:1];
      r.changed++;
      for(let k=0;k<=3;k++){
       r.gain[k]+=+(a>k&&b<=k);
       r.loss[k]+=+(a<=k&&b>k);
      }
     }
    }
   }
  }
 }
 assert.deepEqual(totals,summary.world.current);
 writeFileSync(new URL("dawn-fraction.json",dir),JSON.stringify({eligible:190,excluded:edges.length-190,totals,trials})+"\n");
}finally{rmSync(folder,{recursive:true,force:true})}
