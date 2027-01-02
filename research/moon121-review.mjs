import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculateCheckedOvernightEvents as old,calculatePrayerEvents as raw} from "../test-data/private/swarm/moon121/before/index.js";
import {calculateCheckedOvernightEvents as checked,calculatePrayerEvents as calc} from "../dist/index.js";
const json=f=>JSON.parse(read(f));
const sites=json("../location-catalog/locations.json");
const root="test-data/private/swarm/moon121/";
const nights=json("site/calendar/review/moon119-dawn.json").filter(r=>r.isha>=0);
const run=(fn,q)=>{
 try{return fn(q,false)}catch(e){if(!["local_prayer_night_collision","local_prayer_unresolved"].includes(e.message))throw e;return e.message}
};
const profiles=[["general-standard","standard"],["method-0","hanafi"],["white-standard","standard"],["method-1","hanafi"]];
const rows=[];
for(const {id,date,night,solarNight} of nights){
 const {city,latitude,longitude,timezone}=sites.find(s=>s.id===id);
 for(const [moonsightingProfile,madhab] of profiles){
  const q={latitude,longitude,timezone,date,method:"moonsighting",moonsightingProfile,madhab};
  const shift=n=>({...q,date:new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)});
  for(const p of [shift(-1),q,shift(1)]){
   assert.deepEqual(calc(p),raw(p));
   for(const patch of [{highLatitude:"half"},{highLatitude:"seventh"},{polar:"nearest-day"},{moonsightingProfile:undefined},{moonsightingProfile:madhab==="hanafi"?"red-hanafi":"method-2"}]){
    assert.deepEqual(run(checked,{...p,...patch}),run(old,{...p,...patch}));
   }
  }
  const a=run(checked,shift(-1)),b=run(checked,q),c=run(checked,shift(1));
  const before=run(old,q);
  const row={id,city,date,night,solarNight,moonsightingProfile,previous:typeof before==="string"?before:"returned",status:typeof b==="string"?b:"returned"};
  if(b.events){
   const gap=b.events.fajr.utcMinute-a.events.isha.utcMinute;
   assert.ok(gap>0&&a.events.isha.utcMinute<b.events.imsak.utcMinute);
   if(c.events)assert.ok(b.events.isha.utcMinute<c.events.fajr.utcMinute);
   if(before.events)for(const k of ["dhuhr","asr","maghrib","isha"])assert.deepEqual(before.events[k],b.events[k]);
   Object.assign(row,{gap,merged:b.imsakAtFajr});
  }
  rows.push(row);
 }
}
for(const [profile] of profiles){
 const g=rows.filter(r=>r.moonsightingProfile===profile);
 console.log(profile,g.filter(r=>r.gap).length,g.filter(r=>r.merged).length);
}
const scans=["general-standard","white-standard","world"].map(k=>json(root+k+".json"));
write("site/calendar/review/moon121-sweep.json",JSON.stringify({rows,scans})+"\n");
