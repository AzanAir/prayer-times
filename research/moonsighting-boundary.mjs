// Named catalog sites and synthetic latitude probes are always reported separately.
import assert from "node:assert/strict";
import { readFileSync,writeFileSync } from "node:fs";
import { calculatePrayerEvents } from "../dist/index.js";
import { readCalendar,minute } from "./moonsighting-calendar.mjs";
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites=[],steps=[];
const origin=catalog.find(p=>p.id==="2HJSG");
assert.equal(origin.longitude,-1.627914);
const count=()=>keys.map(()=>[0,0,0,0]);
const minutes=e=>minute(e.time)+1440*e.dayOffset;
function evaluate(point,year,synthetic=false){
 const {id,latitude,longitude,timezone}=point;
 const {days,sha256}=readCalendar(process.argv[2],point,year,2);
 const baseline=count(),profile=count(),loss=count(),previous=count(),outliers=[],predictions=[];
 for(const {date,clocks} of days){
  const options={date,latitude,longitude,timezone,method:"moonsighting"};
  const current=calculatePrayerEvents(options);
  const fit=calculatePrayerEvents({...options,moonsightingProfile:"method-2"});
  const alt=calculatePrayerEvents({...options,moonsightingProfile:"method-2-previous-night"});
  const predicted=keys.map(key=>minutes(fit[key]));
  predictions.push(predicted);
  keys.forEach((key,i)=>{
   const a=minutes(current[key])-clocks[i],b=predicted[i]-clocks[i],c=minutes(alt[key])-clocks[i];
   for(let n=0;n<4;n++){
    baseline[i][n]+=+(Math.abs(a)<=n);
    profile[i][n]+=+(Math.abs(b)<=n);
    loss[i][n]+=+(Math.abs(a)<=n&&Math.abs(b)>n);
    previous[i][n]+=+(Math.abs(c)<=n);
   }
   if(Math.abs(b)>1)outliers.push([date,key,b]);
  });
 }
 sites.push({id,latitude,longitude,timezone,synthetic,year,sha256,days:days.length,baseline,profile,loss,previous,outliers});
 console.log(id,year,profile.map(a=>a[1]),outliers.slice(0,2),loss.map(a=>a[0]));
 return {id,days,predictions};
}
for(const year of [2027,2028,2026]){
 const below=evaluate(origin,year);
 const at=evaluate({...origin,id:"at55",latitude:55},year,true);
 const north=evaluate({...origin,id:"north55",latitude:55.01},year,true);
 for(const [a,b] of [[below,at],[at,north]]){
  const events=keys.map((key,i)=>{
   const raw=a.days.map(({clocks},j)=>b.days[j].clocks[i]-clocks[i]);
   const error=raw.map((v,j)=>b.predictions[j][i]-a.predictions[j][i]-v);
   return {key,min:Math.min(...raw),max:Math.max(...raw),outside:[1,2,3].map(n=>raw.filter(v=>Math.abs(v)>n).length),
    agreement:[1,2,3].map(n=>error.filter(v=>Math.abs(v)<=n).length)};
  });
  steps.push({year,from:a.id,to:b.id,events});
 }
}
for(const id of ["B9XR4","6HGZV","4Z6EW"])evaluate(catalog.find(p=>p.id===id),2027);
writeFileSync(new URL("../site/calendar/review/moonsighting-boundary.json",import.meta.url),JSON.stringify({sites,steps},null,2)+"\n");
