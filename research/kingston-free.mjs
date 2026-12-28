// Rebuild the column study, then remove all printed inputs from prediction.
import {sheets} from "./kingston-columns.mjs";
import {oceanYear,londonMonth} from "./isna-schedules.mjs";
import {estimateKingstonPrintedFajr,calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const archive=process.argv[5];
const rows={},groups=new Map();
function compare(ids,point,date,target,utc){
 const start=Date.parse(date);
 const event=calculatePrayerEvents({...point,date,method:"isna"}).fajr;
 const raw=event.utcMinute-start/60000;
 const west=raw-Number(event.time.slice(0,2))*60-Number(event.time.slice(3));
 assert.ok([240,300].includes(west));
 function predict(delay){
  const sun=new SolarTime(new Date(start-delay*86400000),point);
  return Math.ceil(60*(2*sun.transit-sun.hourAngle(-15,true)));
 }
 const same=predict(0),summer=west===240?predict(1):same;
 const later=Math.max(raw,Math.min(raw+2,same));
 if(utc&&date.startsWith("2026-")){
  const result=estimateKingstonPrintedFajr({date});
  assert.equal(result.delayMinutes,later-raw);
  assert.equal(result.solarFajr,event.time);
 }
 const printed=utc?target:target+west;
 if(utc){
  const key=date.slice(5)+"/"+west;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(printed-raw);
 }
 for(const id of ids){
  const row=rows[id]??={days:0};
  row.days++;
  for(const [name,value] of Object.entries({raw,same,summer,later})){
   const r=row[name]??={within:0,loss:0,exactLoss:0};
   const ok=Math.abs(value-printed)<=1;
   r.within+=+ok;
   r.loss+=+(!ok&&Math.abs(raw-printed)<=1);
   r.exactLoss+=+(raw===printed&&value!==printed);
  }
 }
}
for(const [month,days] of sheets){
 days.sort((a,b)=>a.date.localeCompare(b.date));
 days.forEach(({date,target},i)=>compare([month.slice(0,4),...(i>=7?["subset"]:[])],
  {latitude:44.28452,longitude:-76.54206,timezone:"America/Toronto"},date,target[0],true));
}
for(const [year,expected] of [
 [2025,"403e218d6f9f6105c26e7b0097c86d11c9df7f1bdac98eea6dd0ae8fa3db5267"],
 [2026,"e5e06767927d5eb09e727c26267420243d82080ad0a5760b6e31dd701dc127cd"],
 [2027,"42c7dae6f5d13d21e7ced30958439bcfdb9c370d4eeb787dee00127bd242c9cb"]]){
 const {clocks,digest}=oceanYear(archive,year);
 assert.equal(digest,expected);
 for(const [date,target] of clocks)compare(["NJ"],{latitude:40.03820,longitude:-74.24386,timezone:"America/New_York"},date,target,false);
}
for(const [day,target] of londonMonth(archive+"/icswo.html"))
 compare(["London"],{latitude:42.9317,longitude:-81.19197,timezone:"America/Toronto"},"2026-12-"+day.padStart(2,"0"),target,false);
// The optimal three-minute window starts at an observed integer residual.
const ceiling=[...groups.values()].reduce((sum,g)=>sum+Math.max(...g.map(lo=>g.filter(x=>x>=lo&&x<=lo+2).length)),0);
writeFileSync(new URL("../site/calendar/review/kingston-free.json",import.meta.url),JSON.stringify({rows,ceiling},null,2)+"\n");
