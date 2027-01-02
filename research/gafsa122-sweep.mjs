import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createCatalogCalculator as before} from "../test-data/private/swarm/gafsa122/before/index.js";
import {createCatalogCalculator as after} from "../dist/index.js";
import Solar from "../dist/vendor/adhan/SolarTime.js";
const sites=JSON.parse(read("../location-catalog/locations.json")),a=before(sites),b=after(sites);
const terrain=JSON.parse(read("test-data/private/swarm/gafsa122/interior.json")).results;
assert.equal(sites.length,8490);
const days=["2026-03-20","2026-06-21","2026-09-23","2026-12-21"],ids=new Set();
for(const p of sites)for(const date of days){
 const q={date,method:"tunisia"};
 assert.deepEqual(a(p.id,q),b(p.id,q));
 assert.deepEqual(a(p,q),b(p,q));
 const local={...q,catalogProfile:"local"};
 const x=a(p,local),y=b(p,local);
 if(x.fajr.utcMinute!==y.fajr.utcMinute)ids.add(p.id);
 else assert.deepEqual(x,y);
}
assert.deepEqual([...ids],["26TG9"]);
const keys=["fajr","sunrise","maghrib","isha"];
const counts=keys.map(()=>[0,0,0,0]);
for(const {location:{lat:latitude,lng:longitude},elevation} of terrain){
 const p={latitude,longitude,countryCode:"TN",timezone:"Africa/Tunis"};
 const dip=Math.acos(6371000/(6371000+elevation))*180/Math.PI;
 for(let i=0;i<1095;i++){
  const ms=Date.UTC(2025,0,i+1), date=new Date(ms).toISOString().slice(0,10);
  const x=b(p,{date,method:"tunisia",catalogProfile:"local",madhab:i%2?"hanafi":"standard"});
  const sun=new Solar(new Date(ms),p);
  for(const [j,key] of keys.entries()){
   const minutes=ms/60000+Math.round(60*sun.hourAngle(-(j===1||j===2?50/60:18)-dip,j>=2))+(j===2?2:0);
   const err=Math.abs(x[key].utcMinute-minutes);
   assert.ok(err<=1&&x[key].estimated);
   for(let n=0;n<4;n++)counts[j][n]+=+(err<=n);
  }
  assert.equal(x.fajr.utcMinute-x.imsak.utcMinute,10);
 }
}
console.log(counts);
write("site/calendar/review/gafsa122-sweep.json",JSON.stringify({locations:sites.length,days,changedGPS:[...ids],terrain:terrain.length,dates:1095,keys,counts})+"\n");
