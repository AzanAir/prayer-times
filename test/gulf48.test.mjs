import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const data=JSON.parse(readFileSync(new URL("../site/calendar/review/gulf48.json",import.meta.url)));
const sum=fn=>data.sites.reduce((n,s)=>n+fn(s),0);
test("The six Gulf local calendar controls cannot certify the software preset",()=>{
 assert.equal(data.kind,"contrast");
 assert.equal(data.sites.length,11);
 assert.deepEqual([...new Set(data.sites.map(s=>s.countryCode))].sort(),["AE","BH","KW","OM","QA","SA"]);
 assert.deepEqual(data.sites.filter(s=>s.countryCode==="OM").map(s=>s.days),Array(6).fill(4));
 assert.equal(sum(s=>s.days),894);
 assert.equal(sum(s=>s.solarWithinOne),894);
 assert.equal(sum(s=>s.dawnEarly),894);
 assert.equal(sum(s=>s.counts[0][3]),0);
 assert.equal(sum(s=>s.dawnPairIncompatible),322);
 assert.equal(sum(s=>s.incompatible),162);
 for(const site of data.sites){
  const gaps=Object.entries(site.gaps);
  assert.equal(gaps.reduce((a,[,n])=>a+n,0),site.days);
  assert.equal(gaps.reduce((a,[gap,n])=>a+(Math.abs(+gap-90)>6?n:0),0),site.incompatible);
  for(const counts of site.counts){
   assert.equal(counts.length,4);
   assert.ok(counts.every((v,i)=>v>=0&&v<=site.days&&(!i||v>=counts[i-1])));
  }
 }
});
test("Gulf preserves 90 minutes over every recorded date including the Makkah Ramadan contrast",()=>{
 const seen=new Set();
 for(const {id,latitude,longitude,timezone,ranges,digest,days} of data.sites){
  const hash=createHash("sha256");
  let n=0;
  for(const [first,last] of ranges)for(let t=Date.parse(first);t<=Date.parse(last);t+=86400000){
   const date=new Date(t).toISOString().slice(0,10);
   assert.ok(!seen.has(id+date));seen.add(id+date);n++;
   const ev=calculatePrayerEvents({date,latitude,longitude,timezone,method:"gulf"});
   assert.equal(ev.isha.utcMinute-ev.maghrib.utcMinute,90);
   for(const k of data.keys)hash.update(ev[k].utcMinute+"\n");
  }
  assert.equal(n,days);
  assert.equal(hash.digest("hex"),digest);
 }
 assert.equal(seen.size,894);
});
