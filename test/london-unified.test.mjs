import {createHash} from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {calculateLondonTimetableTrial as london,calculatePrayerEvents} from "../dist/index.js";
import data from "../site/calendar/review/london-unified.json" with {type:"json"};
import office from "../site/calendar/review/mwl-office.json" with {type:"json"};

test("London trial preserves the default policy and rejects unsupported dates and Asr rules",()=>{
 for(const date of ["2024-12-31","2033-01-01","2027-02-29","2032-04-31",null,["2027-01-01"]])
  assert.throws(()=>london({date}),RangeError);
 const date="2027-01-01";
 for(const madhab of ["",null,"other",["standard"]])assert.throws(()=>london({date,madhab}),RangeError);
 const a=london({date});
 assert.equal(a.dhuhr.time,"12:09");
 assert.deepEqual(a,london({date,madhab:"standard"}));
 const base=calculatePrayerEvents({date,latitude:51.5073,longitude:-0.12755,method:"mwl",timezone:"Europe/London"});
 assert.equal(a.dhuhr.utcMinute-base.dhuhr.utcMinute,5);
 assert.ok(base.fajr.utcMinute<a.fajr.utcMinute);
 assert.ok(base.isha.utcMinute>a.isha.utcMinute);
});

test("London annual controls count 2027 once and compare both Asr conventions",()=>{
 assert.equal(data.december,office.digest);
 assert.equal(data.knots.length,21);
 assert.equal(data.results.length,7);
 assert.equal(data.results.find(r=>r.id==="lupt2027").sha256,data.duplicate2027);
 assert.equal(data.results.reduce((n,r)=>n+r.days,0),2557);
 for(const r of data.results){
  assert.equal(r.trial.length,7);
  assert.deepEqual(r.outside,[]);
  for(const a of r.trial)assert.deepEqual(a.slice(1),[r.days,r.days,r.days]);
  for(const a of r.loss)assert.deepEqual(a,[0,0,0,0]);
  if(r.id.startsWith("lupt"))for(const i of [1,2,3,4,5])assert.equal(r.trial[i][0],r.days);
 }
});

test("London browser parity, chronological ordering and summer time for 2025–32",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 let prior;
 for(let ms=Date.UTC(2025,0,1);ms<Date.UTC(2033,0,1);ms+=86400000){
  const date=new Date(ms).toISOString().slice(0,10);
  const a=london({date}),b=london({date,madhab:"hanafi"});
  assert.ok(a.asr.utcMinute<b.asr.utcMinute&&b.asr.utcMinute<a.maghrib.utcMinute);
  if(prior)assert.ok(prior.isha.utcMinute<a.fajr.utcMinute);
  prior=a;
  for(const k of Object.keys(a)){
   if(k!=="asr")assert.deepEqual(a[k],b[k]);
   assert.equal(a[k].dayOffset,0);
  }
  assert.equal(a.imsak.utcMinute,a.fajr.utcMinute-10);
  assert.equal(JSON.stringify(a),JSON.stringify(browser.calculateLondonTimetableTrial({date})));
  assert.equal(JSON.stringify(b),JSON.stringify(browser.calculateLondonTimetableTrial({date,madhab:"hanafi"})));
 }
});

test("Extending London to 2025 preserves all 5,114 previous schedules",()=>{
 const hash=createHash("sha256");
 for(let ms=Date.UTC(2026,0,1);ms<Date.UTC(2033,0,1);ms+=86400000)
  for(const madhab of ["standard","hanafi"])
   hash.update(JSON.stringify(london({date:new Date(ms).toISOString().slice(0,10),madhab})));
 assert.equal(hash.digest("hex"),"9b1f95303101ff2505721da96e5c5109d50c685e12a79cb658853c404b3d2a22");
});
