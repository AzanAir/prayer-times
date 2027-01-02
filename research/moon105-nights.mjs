import {readFileSync as read,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {calculateCheckedOvernightEvents as checked,calculatePrayerEvents as calc} from "../test-data/private/swarm/moon106/before/index.js";
import Solar from "../dist/vendor/adhan/SolarTime.js";
import {catalogs} from "./moon105-plan.mjs";
const prior=await import(pathToFileURL(process.argv[2]??"test-data/private/swarm/moon105/before/dist/index.js"));
function run(fn,q){
 try{return fn(q,false).events.fajr.utcMinute}
 catch(e){if(e instanceof RangeError&&e.message.startsWith("local_prayer_"))return e.message;throw e}
}
const output=[];
for(const r of JSON.parse(read("site/calendar/review/moon105-boundary.json")).rows){
 const p=catalogs.find(p=>p.id===r.id);
 for(const {date,shift,diff} of r.large){
  const q={...p,date,method:"moonsighting",moonsightingProfile:"general-standard"};
  const a=prior.calculatePrayerEvents(q),b=calc(q);
  const yesterday=new Date(Date.parse(date)-86400000).toISOString().slice(0,10);
  const last=calc({...q,date:yesterday}).isha.utcMinute;
  const before=run(prior.calculateCheckedOvernightEvents,q),after=run(checked,q);
  // This is the following night that caused the former Fajr fallback.
  const set=new Solar(new Date(date),p).sunset;
  const rise=new Solar(new Date(Date.parse(date)+86400000),p).sunrise;
  output.push({date,id:r.id,latitude:p.latitude,longitude:p.longitude,timezone:p.timezone,shift,diff,followingNightMinutes:Math.round((24+rise-set)*60),
   before:a.fajr.utcMinute-last,after:b.fajr.utcMinute-last,
   prior:typeof before==="number"?"ok":before,current:typeof after==="number"?"ok":after});
 }
}
console.log(output.length,output.filter(a=>a.minutes<=0).length,output.filter(a=>a.before<=0).length,output.filter(a=>a.after<=0).length);
for(const k of ["prior","current"])console.log(k,output.reduce((acc,r)=>{acc[r[k]]=(acc[r[k]]||0)+1;return acc},{}));
console.log(output.filter(r=>r.id==="39R3H")[0]);
writeFileSync("site/calendar/review/moon105-nights.json",JSON.stringify(output,null,2)+"\n");
