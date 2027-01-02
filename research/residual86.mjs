// Count the same reference once. Missing DE421 crossings do not imply a calendar error.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {minute} from "./moonsighting-calendar.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
import rows from "../site/calendar/review/moon86.json" with {type:"json"};
for(const side of ["standard","hanafi"]){
 const csv=readFileSync("test-data/private/swarm/moon85/"+side+".csv","utf8").trim().split("\n");
 const tally={};
 for(const r of rows.filter(r=>r.madhab===side)){
  const html=readFileSync("test-data/private/swarm/moon86/"+r.id+".html","utf8");
  assert.equal(createHash("sha256").update(html).digest("hex"),r.sha256);
  const cells=[...html.matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim());
  assert.equal(cells.length,8*r.days);
  let misses=0;
  for(let i=0;i<r.days;i++){
   const d=new Date(Date.UTC(r.year,0,1+i)),date=d.toISOString().slice(0,10);
   const [id,day,value]=csv.shift().split(",");
   assert.equal(id+day,r.id+date);
   const {latitude,longitude,timezone,madhab,moonsightingProfile}=r;
   const {asr,dhuhr}=calculatePrayerEvents({latitude,longitude,timezone,madhab,moonsightingProfile,date,method:"moonsighting"});
   const ref=minute(cells[8*i+(side==="standard"?4:5)]);
   if(Math.abs(minute(asr.time)+1440*asr.dayOffset-ref)<=3)continue;
   misses++;
   const gap=value?Math.abs(asr.utcMinute-d/60000-Math.round(+value)):null;
   if(value&&process.argv.includes("--detail"))console.log(id,date,side,asr.time,cells[8*i+3],ref,Math.round(+value),asr.utcMinute-d/60000);
   const key=[value?Math.sign(Math.round(+value)+d/60000-dhuhr.utcMinute):"missing",ref<=minute(cells[8*i+3])?"order":"later",gap===null?"no full disk crossing":gap<=1?"JPL ±1":"JPL >1",asr.estimated?"estimated":"local"].join(" / ");
   tally[key]=(tally[key]??0)+1;
  }
  assert.equal(misses,r.observed-r.now[3]);
 }
 assert.equal(csv.length,0);
 console.log(side,tally);
}
