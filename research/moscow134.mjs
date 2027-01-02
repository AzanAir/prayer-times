import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import Solar from "../dist/vendor/adhan/SolarTime.js";
import {keys,point,times} from "./moscow110-plan.mjs";
import {read2024} from "./moscow127-year.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const rad=Math.PI/180,phi=point.latitude*rad;
function arc(dec,alt){
 const d=dec*rad;
 return Math.acos(Math.max(-1,Math.min(1,(Math.sin(alt*rad)-Math.sin(phi)*Math.sin(d))/(Math.cos(phi)*Math.cos(d)))))*4/rad;
}
export function forecasts(date){
 const base=times(calc({...point,date})),local=times(trial({date,mode:"retain-close"}));
 const solar=new Solar(new Date(date),point);
 const {declination:a}=solar.solar,{declination:b}=solar.nextSolar;
 const mid=(a+b)/2,noon=solar.transit*60;
 const day=s=>(Date.parse(date)-Date.parse(date.slice(0,5)+s))/86400000;
 const modes={base,local};
 for(const [name,am,pm] of [["early",a,mid],["late",mid,b]]){
  const r=arc(am,-50/60),s=arc(pm,-50/60);
  for(const [rule,x] of [["linear",Math.min(day("05-02"),-day("07-30"))/30],
   ["steps",Math.floor(Math.min(day("04-26"),-day("08-05"))/3)/12]]){
   const f=.25+.05*Math.max(0,Math.min(1,x));
   const raw=[noon-Math.min(arc(am,-18),r+.30*(1440-2*r)),noon-r-5,noon+5,base[3]-180,noon+s+5,noon+Math.min(arc(pm,-15),s+f*(1440-2*s))];
   modes[name+"_"+rule]=raw.map((t,j)=>Math.abs(Math.round(t)+180-base[j])<=1?base[j]:Math.round(t)+180);
  }
 }
 if(date.startsWith("2025"))assert.deepEqual(modes.early_linear,local);
 if(date.startsWith("2026"))assert.deepEqual(modes.late_steps,local);
 return modes;
}
export function annual(year){
 return Array.from({length:year===2024?366:365},(_,i)=>forecasts(new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10)));
}
if(import.meta.main){
 const dir="site/calendar/review/";
 const prior=JSON.parse(read(dir+"moscow127-year.json")),history=JSON.parse(read(dir+"years47.json"));
 const {files,monthData}=read2024();
 assert.deepEqual(files,prior.files);
 const years=[];
 for(const year of [2024,2025,2026]){
  const predictions=annual(year);
  let rows;
  if(year===2024)rows=monthData.flat();
  else{
   const file=year===2025?"ruRegion.csv":"ru2026.csv",raw=read("test-data/private/swarm/regions45/"+file);
   assert.equal(hash(raw),history.hashes[file]);
   rows=raw.toString().trim().split(/\r?\n/).map((l,i)=>{
    const [date,...cells]=l.split(",");
    assert.equal(Date.parse(date),Date.UTC(year,0,i+1));
    return cells.map(s=>s.replace(":",""));
   });
  }
  assert.equal(rows.length,predictions.length);
  const modes={};
  for(const mode of Object.keys(predictions[0])){
   const hits=keys.map(()=>[0,0,0,0]),worse=keys.map(()=>0);
   rows.forEach((row,i)=>{
    assert.equal(row.length,6);
    row.forEach((clock,j)=>{
     assert.match(clock,/^[0-2]\d[0-5]\d$/);
     const ref=Number(clock.slice(0,2))*60+Number(clock.slice(2));
     const error=Math.abs(predictions[i][mode][j]-ref);
     worse[j]+=+(error>Math.abs(predictions[i].base[j]-ref));
     hits[j].forEach((_,k)=>hits[j][k]+=+(error<=k));
    });
   });
   modes[mode]={hits,worse};
   console.log(year,mode,hits.map(s=>s[1]).join("/"),hits.map(s=>s[3]).join("/"),worse.reduce((a,b)=>a+b));
  }
  if(year===2024)assert.deepEqual(modes.local.hits,prior.total.safe);
  years.push({year,days:rows.length,digest:hash(JSON.stringify(predictions)),modes});
 }
 write(dir+"moscow134.json",JSON.stringify({keys,years},null,2)+"\n");
}
