import {writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {grid,ceiling} from "./gulf144-model.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
import {catalog,keys,minute,inputs,rows} from "./gulf-calendars.mjs";
import prior from "../site/calendar/review/gulf48.json" with {type:"json"};
assert.deepEqual(inputs,prior.inputs);
const sites=[];
for(const [id,days] of rows){
 const site=catalog.find(p=>p.id===id);
 const old=prior.sites.find(r=>r.id===id);
 const points=grid(site);
 const residuals=points.map(p=>[...days].map(([date,times])=>{
  const e=calculatePrayerEvents({...p,date,timezone:site.timezone,method:"gulf"});
  return keys.map((k,j)=>minute(e[k].time)+1440*e[k].dayOffset-times[j]);
 }));
 const limits=[1,2,3].map(t=>{
  const scores=residuals.map(a=>keys.map((_,j)=>a.filter(d=>Math.abs(d[j])<=t).length));
  assert.deepEqual(scores[0],old.counts.map(a=>a[t]));
  const worst=scores.map(s=>Math.min(...s));
  const bestByEvent=keys.map((_,j)=>Math.max(...scores.map(s=>s[j])));
  const shift=ceiling(residuals[0],t);
  const joint=Math.max(shift.hits,...residuals.slice(1).map(a=>ceiling(a,t).hits));
  return {base:scores[0],bestByEvent,bestFixed:Math.max(...worst),shift,joint};
 });
 sites.push({id,city:site.city,country:site.countryCode,days:days.size,required:Math.ceil(days.size*99/100),limits});
 console.log(id,site.city,days.size,limits[2].bestByEvent[0],limits[2].bestFixed,limits[2].shift.hits,limits[2].joint);
}
writeFileSync("site/calendar/review/gulf144.json",JSON.stringify({kind:"contrast",keys,sites})+"\n");
