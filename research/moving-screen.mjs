// Geometric screening is separate from timetable agreement.
import assert from "node:assert/strict";
import {readFileSync as read, writeFileSync} from "node:fs";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {solar} from "./summer-trial.mjs";
import {risingDawn} from "../dist/dawn-crossing.js";
const points=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(points.length,8490);
const checks=[];
const screen={points:points.length,first:2025,last:2036,counts:{tangent:0,earlier:0,held:0},days:0,changed:0,overlaps:0,unresolved:0};
for(let year=screen.first;year<=screen.last;year++){
 const start=Date.UTC(year,0,1)/86400000,end=Date.UTC(year+1,0,1)/86400000;
 for(const p of points){
  const {latitude:lat,longitude:lon}=p;
  if(lat<48||lat>=60)continue;
  let day=start+1;
  while(day<start+185&&solar(day,lat,lon,16).depth>=18)day++;
  if(day===start+185)continue;
  const edge=solar(day,lat,lon,16);
  const tangent=(18-edge.depth)*3600<=8.8*Math.cos(Math.PI/10)&&risingDawn(day,lat,lon).status==="crossing";
  const last=solar(day-1,lat,lon,16).times;
  const dawn=risingDawn(day-1,lat,lon);
  const excess=dawn.status==="crossing"?dawn.crossing-(day-1)*1440-last[0]-(last[0]-last[2]+725):0;
  if(!tangent&&excess<=0)continue;
  const method=tangent?"tangent":excess>1?"earlier":"held";
  screen.counts[method]++;
  checks.push({id:p.id,lat,lon,year,kind:method,
   crossing:tangent?risingDawn(day,lat,lon).crossing:dawn.crossing,
   threshold:(day-1)*1440+2*last[0]-last[2]+725});
  function annual(diyanetDawnTransition){
   return Array.from({length:end-start},(_,i)=>{
    const date=new Date((start+i)*86400000).toISOString().slice(0,10);
    try{return calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition});}
    catch(e){if(e.message==="local_prayer_unresolved")return null;throw e;}
   });
  }
  const old=annual(),now=annual("moving-sun");
  for(const [i,t] of now.entries()){
   assert.equal(Boolean(t),Boolean(old[i]));
   screen.days++;
   if(!t){screen.unresolved++;continue;}
   for(const k of ["sunrise","dhuhr","asr","maghrib"])assert.deepEqual(t[k],old[i][k]);
   const changed=t.fajr.utcMinute!==old[i].fajr.utcMinute||t.isha.utcMinute!==old[i].isha.utcMinute;
   if(method==="held")assert.ok(!changed);
   if(changed)screen.changed++;
   if(now[i-1]&&t.fajr.utcMinute<=now[i-1].isha.utcMinute){
    screen.overlaps++;
    assert.ok(old[i].fajr.utcMinute<=old[i-1].isha.utcMinute);
   }
  }
 }
 console.log(year,screen.counts);
}
console.log(screen);
writeFileSync(new URL("../site/calendar/review/moving-screen.json",import.meta.url),JSON.stringify(screen)+"\n");
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(checks));
