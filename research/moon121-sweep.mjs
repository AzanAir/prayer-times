import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculateCheckedOvernightEvents as after} from "../dist/index.js";
import {calculateCheckedOvernightEvents as before} from "../test-data/private/swarm/moon121/before/index.js";
const sites=JSON.parse(read("../location-catalog/locations.json"));
const sky=JSON.parse(read("test-data/private/swarm/moon105/sweep.json"));
const folder="test-data/private/swarm/moon121/";
const unresolved=[0,0];
function run(fn,q){
 try{return fn(q,false)}catch(e){if(e.message==="local_prayer_unresolved")unresolved[+(fn===after)]++;else if(e.message!=="local_prayer_night_collision")throw e;return null}
}
const mode=process.argv[2];
const profile=mode==="world"?"general-standard":mode;
const dates=mode==="world"?["2027-03-20","2027-06-21","2027-09-23","2027-12-22"]:Array.from({length:1826},(_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10));
const points=sites.filter(p=>mode==="world"||Math.abs(p.latitude)>=65);
const changes=[];
let oldRejected=0,newRejected=0;
for(const p of points){
 let prior;
 for(const date of dates){
  const q={...p,date,method:"moonsighting",moonsightingProfile:profile};
  const a=run(before,q),b=run(after,q);
  oldRejected+=+!a;
  newRejected+=+!b;
  if(mode!=="world"&&prior&&b)assert.ok(prior.events.isha.utcMinute<b.events.fajr.utcMinute);
  if(JSON.stringify(a)!==JSON.stringify(b)){
   assert.notEqual(mode,"world");
   const keys=a&&b?Object.keys(b.events).filter(k=>a.events[k].utcMinute!==b.events[k].utcMinute):[];
   const [set,rise]=sky[p.id][date]??[];
   const item={id:p.id,date,keys,wasRejected:!a,rejected:!b};
   if(b&&(!a||keys.includes("fajr"))){
    assert.ok(set&&rise&&prior&&b.events.fajr.utcMinute<rise);
    const gap=b.events.fajr.utcMinute-prior.events.isha.utcMinute;
    Object.assign(item,{merged:b.imsakAtFajr,gap,solar:[prior.events.isha.utcMinute-set-5,b.events.fajr.utcMinute-rise+5,b.events.sunrise.utcMinute-rise]});
    assert.ok(gap>0&&b.imsakAtFajr===(gap<=10));
    assert.ok(b.events.imsak.utcMinute>prior.events.isha.utcMinute);
   }
   if(!b)assert.ok(a.events.fajr.utcMinute>=rise||a.events.fajr.utcMinute<=set);
   if(a&&b)assert.ok(keys.every(k=>["imsak","fajr","sunrise","isha"].includes(k)));
   changes.push(item);
  }
  prior=b;
 }
}
console.log(mode,points.length,dates.length,oldRejected,newRejected,changes.length);
write(folder+mode+".json",JSON.stringify({mode,points:points.length,dates:dates.length,oldRejected,newRejected,unresolved,changes})+"\n");
