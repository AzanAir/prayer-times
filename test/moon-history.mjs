import rows from "../site/calendar/review/moon120.json" with {type:"json"};
import assert from "node:assert/strict";
// Reverse only the documented three morning changes before comparing
// historical full-year hashes. Current outputs have their own digest test.
const key=q=>[q.latitude,q.longitude,q.timezone,q.madhab,q.moonsightingProfile,q.date].join("/");
const shifts=new Map();
for(const r of rows){
 const moonsightingProfile=r.madhab==="hanafi"?"method-"+r.option:r.option?"white-standard":"general-standard";
 for(const c of r.changes){
  const k=key({...r,moonsightingProfile,date:c.date});
  if(!shifts.has(k))shifts.set(k,{});
  shifts.get(k)[c.key]=c.shift;
 }
}
export function beforeLocalMorning(q,events){
 const changes=shifts.get(key(q));
 if(!changes)return events;
 const old={...events};
 for(const k of ["imsak","fajr","sunrise"]){
  const e=events[k],shift=changes[k==="imsak"?"fajr":k];
  assert.ok(shift<0);
  const local=e.dayOffset*1440+parseInt(e.time)*60+Number(e.time.slice(3))-shift;
  old[k]={...e,time:new Date(local*60000).toISOString().slice(11,16),dayOffset:Math.floor(local/1440),utcMinute:e.utcMinute-shift,estimated:true};
 }
 return old;
}
