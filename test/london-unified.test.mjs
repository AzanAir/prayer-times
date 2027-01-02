import {createHash} from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {calculateLondonTimetableTrial as london,calculatePrayerEvents} from "../dist/index.js";
import data from "../site/calendar/review/london-unified.json" with {type:"json"};
import office from "../site/calendar/review/mwl-office.json" with {type:"json"};

test("London trial preserves the default policy and rejects unsupported dates and Asr rules",()=>{
 for(const date of ["2022-12-31","2033-01-01","2027-02-29","2032-04-31",null,["2027-01-01"]])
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

test("London browser parity, chronological ordering and summer time for 2023–32",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 let prior;
 for(let ms=Date.UTC(2023,0,1);ms<Date.UTC(2033,0,1);ms+=86400000){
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

test("The leap-year extension preserves all 5,844 earlier London schedules",()=>{
 const hash=createHash("sha256");
 for(let ms=Date.UTC(2025,0,1);ms<Date.UTC(2033,0,1);ms+=86400000)
  for(const madhab of ["standard","hanafi"])
   hash.update(JSON.stringify(london({date:new Date(ms).toISOString().slice(0,10),madhab})));
 assert.equal(hash.digest("hex"),"54ed7e8a99281c9b1e4d41ee6d73425fb8facad675f60b033cdcc67132574ae5");
});

test("London 2024 · both Asr columns, leap day and both DST transitions",()=>{
 const r=JSON.parse(readFileSync(new URL("../site/calendar/review/london82.json",import.meta.url)));
 assert.equal(r.webDays,32);
 assert.equal(r.days,366);
 assert.deepEqual(r.events.map(e=>e.trial[1]),[364,366,366,366,365,366,364]);
 for(const e of r.events){
  assert.deepEqual(e.lost,[0,0,0,0]);
  assert.deepEqual(e.trial.slice(2),[366,366]);
  assert.equal(e.outside.length,366-e.trial[1]);
 }
 assert.deepEqual(Object.keys(r.checks),["2024-02-29","2024-03-31","2024-10-27"]);
 for(const values of Object.values(r.checks))assert.ok(values.length===7&&values.every(x=>Math.abs(x)<=1));
 for(const [date,offset] of [["2024-02-29",0],["2024-03-31",60],["2024-10-27",0]]){
  const event=london({date}).dhuhr;
  assert.equal(parseInt(event.time)*60+Number(event.time.slice(-2))-event.utcMinute%1440,offset);
 }
});

test("Extending London to 2023 preserves all 6,576 previous schedules",()=>{
 const h=createHash("sha256");
 for(let ms=Date.UTC(2024,0,1);ms<Date.UTC(2033,0,1);ms+=86400000)
  for(const madhab of ["standard","hanafi"])
   h.update(JSON.stringify(london({date:new Date(ms).toISOString().slice(0,10),madhab})));
 assert.equal(h.digest("hex"),"0df818ba6f1f55a20231606fa1dd8438fbbce1b79be9083351dd4d559fec7455");
});
test("London 2023 both Asr columns and clock changes",()=>{
 const r=JSON.parse(readFileSync(new URL("../site/calendar/review/london143.json",import.meta.url)));
 assert.equal(r.webDays,32);
 assert.equal(r.days,365);
 assert.deepEqual(r.events.map(e=>e.trial[1]),[358,365,365,365,365,365,358]);
 assert.deepEqual(r.events.map(e=>e.trial[2]),Array(7).fill(365));
 for(const e of r.events)assert.ok(e.outside.every(([,delta])=>delta===-2));
 for(const date of ["2023-03-26","2023-10-29"])assert.ok(r.checks[date].every(d=>Math.abs(d)<=1));
});
