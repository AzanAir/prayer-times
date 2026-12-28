import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateCheckedOvernightEvents} from "../dist/index.js";
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const rows=JSON.parse(readFileSync(new URL("../site/calendar/review/moonsighting-hanafi-stress.json",import.meta.url)));
const key=([id,date])=>id+"/"+date;
const base=new Set(rows[0].overnight.map(key));
const summary=rows.map(({profile,all,high,failures,overnight,rolled})=>{
 const checks={};
 for(const [id,date] of overnight){
   const {latitude,longitude,timezone}=catalog.find(p=>p.id===id);
   let status="ok";
   try{
     calculateCheckedOvernightEvents({latitude,longitude,timezone,date,method:"moonsighting",madhab:"hanafi",
       moonsightingProfile:profile==="default"?undefined:profile},false);
   }catch(e){
     assert.ok(e instanceof RangeError&&e.message.startsWith("local_prayer_"));
     status=e.message;
   }
   checks[status]=(checks[status]??0)+1;
 }
 return {profile,all,high,failed:failures.length,rolled,overlap:overnight.length,newOverlap:overnight.filter(e=>!base.has(key(e))).length,checks};
});
console.log(summary);
writeFileSync(new URL("../site/calendar/review/moonsighting-hanafi-check.json",import.meta.url),JSON.stringify(summary)+"\n");
