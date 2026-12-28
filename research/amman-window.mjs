import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=path=>readFileSync(path,"utf8").trim().split(/\r?\n/).map(line=>line.split(","));
const [first,prior,april,cities,astro,aqaba]=process.argv.slice(2);
const points=new Map(JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url))).filter(r=>r.countryCode==="JO").map(r=>[r.id,r]));
const calendar=new Map();
const put=([date,...fields])=>{
 assert.equal(fields.length,6);
 const values=fields.map(v=>{assert.match(v,/^[0-2]\d:[0-5]\d$/);return parseInt(v)*60+Number(v.slice(-2))});
 if(calendar.has(date)) {assert.equal(date,"2026-04-17");assert.deepEqual(calendar.get(date),values)}
 calendar.set(date,values);
};
for(const path of [first,prior,april])read(path).forEach(put);
assert.equal(calendar.size,70);
const solar=new Map(read(astro).map(([date,...v])=>[date,v.map(Number)]));
const weekdays=read(april).map(r=>r[0]);
assert.deepEqual(weekdays,Array.from({length:30},(_,i)=>new Date(Date.UTC(2026,3,i+1)).toISOString().slice(0,10)).filter(v=>v!=="2026-04-26"));
const clock=s=>parseInt(s)*60+Number(s.slice(-2));
const stats=()=>({counts:[0,0,0,0],loss:[0,0,0,0],min:Infinity,max:-Infinity});
function add(r,value,old,target){
 const delta=value-target;
 for(let limit=0;limit<4;limit++){
  const ok=Math.abs(delta)<=limit;
  r.counts[limit]+=+ok;
  r.loss[limit]+=+(!ok&&Math.abs(old-target)<=limit);
 }
 r.min=Math.min(r.min,delta);r.max=Math.max(r.max,delta);
}
const base=(id,date)=>calculatePrayerEvents({...points.get(id),method:"jordan",date});
const models=Object.fromEntries(["catalog","marka","flat","dip","airport","trial"].map(id=>[id,stats()]));
const events=keys.map(stats),misses=[];
for(const [date,target] of calendar){
 const a=base("D4TZU",date),b=calculateAmmanTimetableTrial({date});
 const original=clock(a.sunrise.time);
 const marka=clock(calculatePrayerEvents({latitude:31.98333,longitude:35.98333,method:"jordan",timezone:"Asia/Amman",date}).sunrise.time);
 const [flat,dip,airport]=solar.get(date).map(Math.round);
 assert.ok(Math.abs(flat-marka)<=1);
 for(const [model,value] of Object.entries({catalog:original,marka,flat,dip,airport,trial:clock(b.sunrise.time)}))
  add(models[model],value,original,target[1]);
 keys.forEach((key,i)=>{
  const predicted=clock(b[key].time);
  add(events[i],predicted,clock(a[key].time),target[i]);
  if(Math.abs(predicted-target[i])>3)misses.push([date,key,predicted-target[i]]);
 });
}
const peerRows=read(cities);
assert.equal(peerRows.length,58);
const peers=[],controls=[];
for(const id of ["D4TZU","KZCRJ","CKM7B","X7EGJ"]){
 const shared=id==="D4TZU"||id==="KZCRJ";
 const rows=shared?read(april):peerRows.filter(r=>r[0]===id).map(r=>r.slice(1));
 assert.deepEqual(rows.map(r=>r[0]),weekdays);
 const raw=stats(),minusSix=stats(),local=shared?stats():null;
 for(const [date,,rise] of rows){
  const before=clock(base(id,date).sunrise.time);
  add(raw,before,before,clock(rise));
  add(minusSix,before-6,before,clock(rise));
  if(shared)add(local,clock(calculateAmmanTimetableTrial({date}).sunrise.time),before,clock(rise));
 }
 peers.push({id,raw,minusSix,local});
 if(shared)continue;
 const flat=stats(),dip=stats(),paired=stats(),errors=[];
 for(const [date,,rise] of rows){
  const before=clock(base(id,date).sunrise.time),target=clock(rise);
  const [level,high]=solar.get(id+"@"+date).map(Math.round);
  assert.ok(Math.abs(level-before)<=1);
  add(flat,level,before,target);
  add(dip,high,before,target);
  add(paired,high,level,target);
  errors.push([date,before-target,level-target,high-target]);
 }
 // Intersection of all permissible integer advances for the rounded city clock.
 const ranges=[1,2,3].map(limit=>{
  const lo=raw.max-limit,hi=raw.min+limit;
  return lo<=hi?[lo,hi]:null;
 });
 // Independent calendar dates, excluded from the April interval calculation.
 const outside=[],winter=readings(id,1,9,[454,454,459,454],[453,453,453,453]),
  summer=readings(id,7,11,[334,334,333,339],[345,346,336,347]);
 function readings(city,month,first,irbid,aqaba){
  return (city==="CKM7B"?irbid:aqaba).map((value,i)=>{
   const date=new Date(Date.UTC(2026,month-1,first+i)).toISOString().slice(0,10);
   return [date,clock(base(city,date).sunrise.time)-value];
  });
 }
 outside.push(...winter,...summer);
 const transfer=stats(),prior=stats();
 for(const [,delta] of outside){
  add(prior,delta,delta,0);
  add(transfer,delta-3,delta,0);
 }
 controls.push({id,outside,prior,transfer,height:id==="CKM7B"?620:10,flat,dip,paired,ranges,errors});
}
const july=read(aqaba);
assert.equal(july.length,31);
const secondary={raw:stats(),trial:stats(),days:july.length};
july.forEach(([date,t],i)=>{
 assert.equal(date,"2026-07-"+String(i+1).padStart(2,"0"));
 assert.match(t,/^05:[0-5]\d$/);
 const before=clock(base("X7EGJ",date).sunrise.time);
 add(secondary.raw,before,before,clock(t));
 add(secondary.trial,before-3,before,clock(t));
});
const digests=[april,cities,aqaba].map(path=>createHash("sha256").update(readFileSync(path)).digest("hex"));
writeFileSync(new URL("../site/calendar/review/amman-window.json",import.meta.url),JSON.stringify({digests,days:calendar.size,models,events,misses,peers,controls,secondary},null,2)+"\n");
