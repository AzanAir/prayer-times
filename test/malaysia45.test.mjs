import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Labuan 2018 keeps every printed date and isolates the August column hypothesis",()=>{
 const r=read("malaysia45");
 assert.deepEqual(r.keys,["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
 assert.equal(r.pdf,"6e2817b321b9d3d931cb0546fc469649911f9b5ba4b61acb088dafba1980569b");
 assert.equal(r.zone,"WLY02");
 assert.equal(r.year,2018);
 assert.deepEqual(r.literal.map(c=>c[2]),[334,334,334,334,334,365]);
 assert.ok(r.literal.every(c=>c[0]===365));
 for(const [key,n] of [["unaffected",334],["augustHypothesis",31],["independent",334],["solarAgreement",365]]){
  assert.equal(r[key].length,6);
  for(const [days,exact,...hits] of r[key]){
   assert.equal(days,n);
   assert.ok(exact>=0&&exact<=n);
   assert.deepEqual(hits,[n,n,n]);
  }
 }
 assert.throws(()=>calculateJakimHistoricalZone({zone:"WLY02",date:"2018-08-01"}),RangeError);
});
test("The two-point Labuan projection agrees with the supported January 2019 boundary",()=>{
 const points=read("zones").WLY02.points.map(([latitude,longitude])=>({latitude,longitude}));
 for(let i=1;i<=31;i++){
  const start=Date.UTC(2019,0,i),date=new Date(start).toISOString().slice(0,10);
  const ref=calculateJakimHistoricalZone({zone:"WLY02",date});
  const direct=calculateJakimZoneEvents({date,points});
  const dawn=Math.max(...points.map(p=>Math.ceil(Math.floor(new SolarTime(new Date(start),p).hourAngle(-20,false)*3600)/60)));
  assert.equal(ref.fajr.utcMinute,start/60000+dawn);
  for(const k of ["sunrise","dhuhr","asr","maghrib","isha"])assert.deepEqual(ref[k],direct[k]);
 }
});

import {runInNewContext} from "node:vm";
import {createHash} from "node:crypto";
import {calculateJakimCatalogTrial} from "../dist/index.js";
import places from "../research/calculator-cities.json" with {type:"json"};
test("Labuan 2018 supports only verified dates in both zone and catalog APIs on Node and browser",()=>{
 const ref=read("malaysia45"),zone="WLY02",location=places.find(p=>p.id==="SLKGC");
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const hash=createHash("sha256");
 for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2018,0,i+1)).toISOString().slice(0,10);
  if(date.startsWith("2018-08")){
   for(const api of [browser,{calculateJakimHistoricalZone,calculateJakimCatalogTrial}]){
    assert.throws(()=>api.calculateJakimHistoricalZone({zone,date}),/Unsupported/);
    assert.throws(()=>api.calculateJakimCatalogTrial({location,date}),/Unsupported/);
   }
   continue;
  }
  const events=calculateJakimHistoricalZone({date,zone});
  assert.deepEqual(calculateJakimCatalogTrial({date,location}),{zone,events});
  assert.equal(JSON.stringify(browser.calculateJakimHistoricalZone({date,zone})),JSON.stringify(events));
  assert.equal(JSON.stringify(browser.calculateJakimCatalogTrial({date,location})),JSON.stringify({zone,events}));
  const minutes=ref.keys.map(k=>events[k].utcMinute+480-Date.parse(date)/60000);
  assert.ok(minutes.every((n,j)=>n>=0&&n<1440&&(!j||n>minutes[j-1])));
  assert.equal(events.fajr.utcMinute-events.imsak.utcMinute,10);
  hash.update(date+" "+minutes.join(",")+"\n");
 }
 assert.equal(hash.digest("hex"),ref.digest);
 for(const date of ["2017-12-31","2018-02-29","2018-13-01","2018-8-01"])
  assert.throws(()=>calculateJakimHistoricalZone({date,zone}),RangeError);
 assert.throws(()=>calculateJakimCatalogTrial({date:"2018-12-31",location:{...location,latitude:5}}),RangeError);
});
