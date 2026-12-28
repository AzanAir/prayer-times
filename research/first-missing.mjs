// Test only the first spring night classified as missing. Never use calendar clocks to select it.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,cpSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {pathToFileURL} from "node:url";
import {solar} from "./summer-trial.mjs";
import {risingDawn} from "../dist/dawn-crossing.js";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const read=path=>JSON.parse(readFileSync(path));
const dir=new URL("../site/calendar/review/",import.meta.url);
const archive=read(process.argv[2]);
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const edges=new Map(read(new URL("last-dawn-jpl.json",dir)).edges.map(e=>[e.id,e]));
const {summary,events}=read(new URL("annual-clock-refresh.json",dir));
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
const dist=d=>Math.abs((d+3600)%1440-720);
const counts=()=>({changed:0,loss:[0,0,0,0],gain:[0,0,0,0]});
const score=()=>[counts(),counts(),counts(),counts()];
const bands=[1,10,60,null];
const stats={},sites=[],patch={},points=[],checks=[];
for(const [id,{url}] of Object.entries(archive)){
 const p=calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":url});
 points.push({p,id});
 const {latitude:lat,longitude:lon}=p;
 if(lat<48.5)continue;
 for(const year of [2025,2026,2027,2028]){
  const start=Date.UTC(year,0,1)/86400000;
  const raw=Array.from({length:Date.UTC(year+1,0,1)/86400000-start},(_,i)=>solar(start+i,lat,lon,16));
  const i=raw.findIndex(r=>!Number.isFinite(r.times[0]));
  if(i<1)continue;
  const d=start+i,probe=risingDawn(d,lat,lon);
  const date=new Date(d*86400000).toISOString().slice(0,10);
  const both=raw.some(r=>!Number.isFinite(r.times[5]));
  const gap=(18-raw[i].depth)*3600;
  checks.push({id,date,lat,lon,status:probe.status,crossing:probe.crossing});
  const totals=stats[year]??={checked:0,uncertain:0,absent:0,crossing:0,selected:bands.map(()=>[0,0])};
  totals.checked++;totals[probe.status]++;
  if(year===2027)assert.equal(edges.get(id).baseline[0],i);
  if(probe.status!=="crossing")continue;
  bands.forEach((v,k)=>{if(v===null||gap<=v)totals.selected[k][+both]++});
  if(year!==2027)continue;
  assert.equal(edges.get(id).actual[0],i+1);
  patch[lat+","+lon]=[i,probe.crossing-d*1440];
  sites.push({id,region:byCode[p.countryCode],date,both,gap,clearance:(probe.depth-18)*3600,events:score()});
 }
}
writeFileSync(process.argv[3],JSON.stringify(checks));
const folder=mkdtempSync(tmpdir()+"/spring-");
const totals=events.map(()=>[0,0,0,0,0]);
try{
 cpSync(new URL("../dist/",import.meta.url),folder,{recursive:true});
 writeFileSync(folder+"/package.json",'{"type":"module"}');
 const src=readFileSync(folder+"/turkey.js","utf8");
 const needle="const rows = raw.map";
 assert.equal(src.split(needle).length,2);
 writeFileSync(folder+"/turkey.js","const patch="+JSON.stringify(patch)+";\n"+src.replace(needle,`
 const entry=patch[lat+","+lon];
 if(year===2027&&entry)raw[entry[0]].times[0]=entry[1];
 `+needle));
 const trial=(await import(pathToFileURL(folder+"/index.js"))).calculateDiyanetEstimate;
 for(const {p,id} of points){
  const site=sites.find(s=>s.id===id);
  for(const [date,...clocks] of archive[id].current??archive[id].old){
   const o={...p,date,diyanetProfile:"world",polar:"seasonal"};
   const base=calculateDiyanetEstimate(o),alt=trial(o);
   const errors=r=>events.map((key,i)=>minute(r[key].time)-minute(clocks[i]));
   const a=errors(base),b=errors(alt);
   a.forEach((v,i)=>{
    totals[i][0]++;
    for(let k=0;k<=3;k++)totals[i][k+1]+=+(dist(v)<=k);
    if(!site||i!==0&&i!==5)assert.equal(base[events[i]].utcMinute,alt[events[i]].utcMinute);
   });
   if(!site)continue;
   const values=r=>[r[0],r[5],r[1]-r[0],r[5]-r[4]];
   const after=values(b);
   values(a).forEach((v,i)=>{
    const dest=site.events[i];
    dest.changed+=+(dist(v-after[i])!==0);
    for(let k=0;k<=3;k++){
     dest.gain[k]+=+(dist(v)>k&&dist(after[i])<=k);
     dest.loss[k]+=+(dist(v)<=k&&dist(after[i])>k);
    }
   });
  }
 }
}finally{rmSync(folder,{recursive:true,force:true})}
assert.deepEqual(totals,summary.world.current);
const trials=[];
for(const band of bands)for(const onlyDawn of [false,true]){
 const subset=sites.filter(r=>(!onlyDawn||!r.both)&&(band===null||r.gap<=band));
 const result=score();
 for(const r of subset)r.events.forEach((row,i)=>{
  result[i].changed+=row.changed;
  for(const k of ["gain","loss"])row[k].forEach((n,j)=>result[i][k][j]+=n);
 });
 trials.push({band,onlyDawn,count:subset.length,events:result});
}
writeFileSync(new URL("first-missing.json",dir),JSON.stringify({stats,sites,trials,totals})+"\n");
