import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const rows=[];
for(let year=2025;year<=2028;year++){
 const dates=Array.from({length:(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400e3},(_,i)=>new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10));
 const r={year,annual:0,other:0,changed:0,sites:[],overnight:0};
 for(const {latitude,longitude,timezone,id} of catalog){
  const high=Math.abs(latitude)>=55;
  let previous,changes=0;
  for(const date of high?dates:dates.filter(d=>["03-20","06-21","09-22","12-21"].includes(d.slice(5)))){
   const o={latitude,longitude,timezone,date,method:"moonsighting"};
   const raw=calc({...o,moonsightingProfile:"method-2"});
   const trial=calc({...o,moonsightingProfile:"method-2-local-asr"});
   if(high)r.annual++;else r.other++;
   for(const k of Object.keys(raw)){
    if(k==="asr"&&raw[k].utcMinute!==trial[k].utcMinute){
     assert.ok(!raw[k].estimated&&trial[k].estimated&&latitude>=55);
     assert.equal(Math.abs(raw[k].utcMinute-trial[k].utcMinute),1);
     changes++;
    }else assert.deepEqual(trial[k],raw[k]);
   }
   if(previous>=trial.fajr.utcMinute)r.overnight++;
   previous=trial.isha.utcMinute;
  }
  if(changes)r.sites.push({id,changes});
  r.changed+=changes;
 }
 console.log(year,r.annual,r.other,r.changed,r.sites.length,r.overnight);
 rows.push(r);
}
writeFileSync(new URL("../site/calendar/review/moonsighting-asr-stress.json",import.meta.url),JSON.stringify(rows)+"\n");
