import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {explainPrayerEvents} from "../dist/index.js";
const rows=JSON.parse(readFileSync(new URL("../site/calendar/review/moon48.json",import.meta.url)));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sum=(field,t)=>rows.reduce((s,r)=>s+r[field][5][t],0);
test("The four 2030 controls stay outside the original ten city-years",()=>{
 assert.equal(rows.length,14);
 assert.equal(new Set(rows.map(r=>r.id+"/"+r.year)).size,14);
 assert.equal(new Set(rows.map(r=>r.sha256)).size,14);
 assert.deepEqual(rows.filter(r=>r.year===2030).map(r=>r.id),["2HJSG","4RYBE","D8F7Q","U7V3B"]);
 for(const r of rows){
  assert.equal(r.days,r.year===2028?366:365);
  for(const k of keys.keys()){
   assert.equal(r.option[k][1],r.days);
   assert.equal(r.retained[k][3],r.days);
   assert.equal(r.seconds[k][1],r.days);
   assert.deepEqual(r.retainedLoss[k],[0,0,0,0]);
  }
 }
 assert.deepEqual(["base","option","retained","seconds"].map(f=>sum(f,0)),[586,4810,4657,4705]);
 assert.deepEqual(["loss","retainedLoss","secondsLoss"].map(f=>sum(f,0)),[22,0,1]);
 assert.equal(sum("retained",1),5107);
 assert.deepEqual(rows.flatMap(r=>r.exceptions),[{date:"2030-05-16",k:"isha",x:0,y:1,z:0,w:1,deltaMs:67000}]);
});
test("Reproduce both solar schedules and pre-rounding deltas for 5,112 provider dates",()=>{
 for(const r of rows){
  const hash=createHash("sha256");
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i+1)).toISOString().slice(0,10);
   const input={latitude:r.latitude,longitude:r.longitude,timezone:r.timezone,date,method:"moonsighting"};
   const a=explainPrayerEvents(input),b=explainPrayerEvents({...input,moonsightingProfile:"method-2"});
   for(const k of keys){
    const x=a.events[k].utcMinute,y=b.events[k].utcMinute;
    hash.update(x+"/"+y+"\n");
    hash.update((y-x)*60000+a.details[k].roundingMs-b.details[k].roundingMs+"\n");
   }
  }
  assert.equal(hash.digest("hex"),r.engine,r.id);
 }
});
