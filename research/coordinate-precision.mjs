// Offline sensitivity analysis. No point is estimated from the reference clocks.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const read=path=>JSON.parse(readFileSync(path));
const records=read(process.argv[2]);
const dir=new URL("../site/calendar/review/",import.meta.url);
const {events,summary}=read(new URL("annual-clock-refresh.json",dir));
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
const dist=d=>Math.abs((d+3600)%1440-720);
const focus=["9QUML","Z9DYF","2BJ64","7JHLD","5QKY5","ET9YU"];
const grids=[3600,600,100,60];
const metrics=[...events,"morning","evening"];
const counters=()=>metrics.map(()=>({n:0,base:[0,0,0,0],gain:[0,0,0,0],loss:[0,0,0,0],changed:0,max:0}));
const rows={};
function run(point,days){
 return days.map(([date,...expected])=>{
  const result=calculateDiyanetEstimate({...point,date,diyanetProfile:"world",polar:"seasonal"});
  const errors=events.map((key,i)=>minute(result[key].time)-minute(expected[i]));
  return [...errors,errors[1]-errors[0],errors[5]-errors[4]];
 });
}
for(const [id,{old,current,url}] of Object.entries(records)){
 const p=calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":url});
 const region=byCode[p.countryCode];
 const days=current??old,base=run(p,days);
 for(const unit of grids){
  const round=x=>Math.sign(x)*Math.floor(Math.abs(x)*unit+0.500000001)/unit;
  const trial=run({...p,latitude:round(p.latitude),longitude:round(p.longitude)},days);
  const scopes=["world",region,...(focus.includes(id)?[id]:[])];
  for(const scope of scopes){
   const counts=(rows[scope]??={})[unit]??=counters();
   base.forEach((v,i)=>v.forEach((error,j)=>{
    const a=dist(error),b=dist(trial[i][j]),delta=dist(trial[i][j]-error);
    const r=counts[j];
    r.n++;
    r.changed+=+(delta!==0);
    r.max=Math.max(r.max,delta);
    for(let k=0;k<=3;k++){
     r.base[k]+=+(a<=k);
     r.gain[k]+=+(a>k&&b<=k);
     r.loss[k]+=+(a<=k&&b>k);
    }
   }));
  }
 }
}
assert.equal(Object.keys(records).length,750);
for(const key of ["world","AS","OC"])for(const unit of grids){
 const expected=[...summary[key].current,summary[key].intervals[0],summary[key].intervals[4]];
 assert.deepEqual(rows[key][unit].map(r=>[r.n,...r.base]),expected);
}
const csv=["scope,units_per_degree,metric,tolerance,observed,original,trial,gained,lost,changed,max_clock_change"];
for(const [scope,data] of Object.entries(rows))for(const unit of grids){
 data[unit].forEach((r,i)=>r.base.forEach((a,k)=>csv.push([scope,unit,metrics[i],k,r.n,a,a+r.gain[k]-r.loss[k],r.gain[k],r.loss[k],r.changed,r.max].join(","))));
}
writeFileSync(new URL("coordinate-precision.csv",dir),csv.join("\n")+"\n");
writeFileSync(new URL("coordinate-precision.json",dir),JSON.stringify({metrics,grids,focus,rows})+"\n");
