import assert from "node:assert/strict";
import * as old from "../test-data/private/swarm/moscow127/before/index.js";
import * as current from "../test-data/private/swarm/moscow134/before/index.js";
import {point} from "./moscow110-plan.mjs";
const previous=old.calculateMoscowTimetableTrial;
const trial=current.calculateMoscowTimetableTrial;
let unchanged=0,added=0,unsupported=0;
const gaps=[];
const utc=date=>Date.parse(date)/60000;
for(let t=Date.UTC(2020,0,1);t<Date.UTC(2028,0,1);t+=86400000){
 const date=new Date(t).toISOString().slice(0,10);
 for(const madhab of ["standard","hanafi"]){
  const q={...point,date,madhab};
  assert.deepEqual(old.calculatePrayerEvents(q),current.calculatePrayerEvents(q));
 }
 const has=(fn)=>{try{fn({date});return true}catch(e){assert.match(e.message,/studied calendar date/);return false}};
 if(!has(trial)){assert.ok(!has(previous));unsupported++;continue}
 if(!has(previous)){added++;continue}
 for(const mode of ["retain-close","reconstruction"])for(const madhab of ["standard","hanafi"]){
  const q={date,mode,madhab};
  assert.deepEqual(trial(q),previous(q));
 }
 unchanged++;
}
for(const date of ["2020-05-23","2021-05-12","2022-05-02","2023-04-21"]){
 const next=new Date(Date.parse(date)+86400000).toISOString().slice(0,10);
 const e=trial({date,mode:"retain-close"}).fajr;
 const b=current.calculatePrayerEvents({...point,date:next}).fajr;
 assert.throws(()=>trial({date:next}),/studied calendar date/);
 gaps.push([date,e.time,b.time,b.utcMinute-utc(next)-(e.utcMinute-utc(date))]);
}
assert.deepEqual([unchanged,added,unsupported],[1700,89,1133]);
console.log({unchanged,added,unsupported,gaps});
