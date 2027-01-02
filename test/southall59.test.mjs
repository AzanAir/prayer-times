import {test} from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/southall59.json",import.meta.url)));
const samples=Object.fromEntries(report.rows.map(r=>[r.id,r]));
test("Southall source month and London predictions stay pinned without counting new dates",()=>{
 const hash=createHash("sha256");
 const times=events=>report.keys.map(k=>Number(events[k].time.slice(0,2))*60+Number(events[k].time.slice(-2))+1440*events[k].dayOffset);
 for(let i=1;i<=31;i++){
  const date="2026-12-"+String(i).padStart(2,"0");
  const base=times(calculatePrayerEvents({date,method:"mwl",latitude:51.497428,longitude:-0.399292,timezone:"Europe/London"}));
  hash.update(JSON.stringify([date,base,times(calculateLondonTimetableTrial({date}))]));
 }
 assert.equal(report.days,31);
 assert.equal(report.hashes["Southall%20UB2%205NS.csv"],"cbadaf508f1b60702c5745b5e8d03ae792b9966b8d1be951bc817668f7e55dea");
 assert.equal(hash.digest("hex"),report.predictions);
 assert.deepEqual(report.unavailable,[2025,2027]);
 assert.deepEqual(samples.mwl.hits.map(v=>v[3]),[0,2,0,31,0]);
});
test("London twilight intervals reproduce the Southall sample while raw astronomical angles miss",()=>{
 assert.deepEqual(report.keys,["fajr","sunrise","dhuhr","maghrib","isha"]);
 assert.deepEqual(report.intervalRange,[[97,102],[97,97]]);
 assert.deepEqual(Object.keys(report.intervals),[2025,2027,2028,2029,2030,2031,2032].map(String));
 for(const counts of Object.values(report.intervals))assert.deepEqual(counts,[31,31]);
 assert.deepEqual(report.maxPhysicalGap,[0,1,0,1,0]);
 assert.deepEqual(report.angleRange,{fajrAngle:[14.6268,15.6466],ishaAngle:[14.2065,14.6611]});
 for(const r of [samples.solarSouthall,samples.solarCharing]){
  for(const i of [0,4])assert.equal(r.hits[i][3],0);
 }
 for(const r of [samples.transfer,samples.london]){
  for(const hits of r.hits)assert.equal(hits[1],31);
 }
 for(const r of report.rows)for(const [i,hits] of r.hits.entries()){
  hits.forEach((v,t)=>assert.equal(v,samples.mwl.hits[i][t]+r.gain[i][t]-r.loss[i][t]));
 }
});
