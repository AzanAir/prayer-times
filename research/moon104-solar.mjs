import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const points=JSON.parse(read("../location-catalog/locations.json")).filter(p=>Math.abs(p.latitude)>=65);
const reference=JSON.parse(read("test-data/private/swarm/moon104/sweep.json"));
const results=[];
for(const point of points){
 const r={id:point.id,physical:Object.keys(reference[point.id]).length,changed:0,exact:[0,0],within1:[0,0],peak:[0,0]};
 for(let i=0;i<1826;i++){
  const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
  const a=calc({...point,date,method:"moonsighting",moonsightingProfile:"general-standard"});
  if(!a.sunrise.estimated||a.fajr.estimated||a.isha.estimated)continue;
  const pair=reference[point.id][date];
  assert.ok(pair,point.id+date);
  r.changed++;
  for(const [j,key] of ["fajr","isha"].entries()){
   const error=Math.abs(a[key].utcMinute-pair[j]);
   r.exact[j]+=+(error===0);r.within1[j]+=+(error<=1);
   r.peak[j]=Math.max(r.peak[j],error);
   if(error>1)console.log(r.id,date,key,error);
  }
 }
 results.push(r);
}
console.log(results.reduce((n,r)=>n+r.changed,0),results.reduce((n,r)=>n+r.physical,0));
writeFileSync("site/calendar/review/moon104-solar.json",JSON.stringify(results,null,2)+"\n");
