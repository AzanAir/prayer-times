import test from "node:test";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import data from "../site/calendar/review/moonsighting-boundary.json" with {type:"json"};
import solar from "../site/calendar/review/moonsighting-boundary-solar.json" with {type:"json"};

test("preserve the inclusive 55° threshold without rounding nearby latitudes",()=>{
 const calc=latitude=>calculatePrayerEvents({date:"2027-06-21",latitude,longitude:-1.627914,
  timezone:"Europe/London",method:"moonsighting",moonsightingProfile:"method-2"});
 const below=calc(54.989692),at=calc(55);
 assert.equal(at.fajr.utcMinute-below.fajr.utcMinute,66);
 assert.equal(at.sunrise.utcMinute,below.sunrise.utcMinute);
 assert.equal(at.isha.utcMinute-below.isha.utcMinute,-25);
 assert.equal(calc(54.999999).fajr.time,below.fajr.time);
 assert.equal(calc(55.000001).fajr.time,at.fajr.time);
});
test("UK publication controls and synthetic probes remain separate across the leap day",()=>{
 assert.equal(data.sites.length,12);
 const cities=data.sites.filter(v=>!v.synthetic);
 assert.equal(new Set(cities.map(v=>v.id)).size,4);
 assert.equal(cities.reduce((n,r)=>n+r.days,0),2191);
 assert.equal(cities.reduce((n,r)=>n+r.loss[5][0],0),32);
 for(const r of data.sites){
  assert.equal(r.days,r.year===2028?366:365);
  assert.equal(r.profile.length,6);
  assert.deepEqual(r.outliers,[]);
  for(const a of r.profile)assert.deepEqual(a.slice(1),[r.days,r.days,r.days]);
  assert.ok(r.loss.every(a=>a.slice(1).every(n=>n===0)));
 }
 assert.equal(data.steps.length,6);
 for(const {year,from,events} of data.steps){
  assert.ok(events.every(e=>e.agreement[0]===(year===2028?366:365)));
  if(from==="at55")assert.ok(events.every(e=>e.outside[0]===0));
  else{
   assert.equal(events[0].max,year===2026?67:66);
   assert.equal(events[5].min,-25);
  }
 }
 assert.equal(solar.length,6);
 assert.ok(solar.every(r=>r.maxSeconds.every(n=>n<=5)));
});
