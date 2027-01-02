import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,explainPrayerEvents} from "../dist/index.js";
import audit from "../site/calendar/review/winter74.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const hash=a=>createHash("sha256").update(JSON.stringify(a)).digest("hex");
const profile="red-hanafi-local-asr";
const option={method:"moonsighting",madhab:"hanafi",moonsightingProfile:profile};
test("local two-shadow trial preserves the other events and all borrowed Asr times in seven full calendars",()=>{
 const totals=[0,0,0,0],prior=[0,0,0,0];
 for(const r of audit.rows){
  const {latitude,longitude,timezone,year}=r;
  const before=[],after=[];
  let changed=0;
  assert.equal(r.days,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
   const p={...option,latitude,longitude,timezone,date};
   const a=calculatePrayerEvents({...p,moonsightingProfile:"red-hanafi"});
   const b=calculatePrayerEvents(p);
   before.push(a.asr);after.push(b.asr.utcMinute);
   assert.deepEqual({...b,asr:a.asr},a);
   const delta=b.asr.utcMinute-a.asr.utcMinute;
   if(!delta){assert.deepEqual(a.asr,b.asr);continue;}
   changed++;
   const {events,details:{asr:t}}=explainPrayerEvents(p);
   assert.deepEqual(events,b);
   assert.ok(!a.asr.estimated&&b.asr.estimated&&!t.polarSubstitution);
   assert.equal(t.shadowLengths,2);
   assert.equal(Math.abs(delta),1);
   assert.equal(t.adjustmentMinutes,delta);
   assert.equal(t.baseUtcMs+60000*delta+t.roundingMs,b.asr.utcMinute*60000);
   assert.ok(b.dhuhr.utcMinute<b.asr.utcMinute&&b.asr.utcMinute<b.maghrib.utcMinute);
  }
  assert.equal(hash(before),r.digest);
  assert.equal(hash(after),r.trial);
  assert.equal(changed,r.changed);
  assert.ok(r.maxSeconds<=60&&!r.unverified&&!r.loss);
  for(let k=0;k<4;k++){totals[k]+=r.now[k];prior[k]+=r.old[k];}
  assert.equal(r.misses.length,r.days-r.now[3]);
  assert.ok(r.misses.every(m=>!m.changed&&m.est&&Math.abs(m.delta)>3));
 }
 assert.deepEqual(prior,[548,1786,1956,1958]);
 assert.deepEqual(totals,[672,1949,1956,1958]);
});
test("polar winter order limits and physical checks retain the entire denominator",()=>{
 const misses=audit.rows.slice(0,3).flatMap(r=>r.misses);
 assert.equal(misses.length,192);
 assert.deepEqual(["below","low","local"].map(k=>misses.filter(m=>m.reason===k).length),[166,20,6]);
 assert.ok(misses.every(m=>Math.abs(m.fixedError)<=1&&(m.localGap===null||m.localGap<=0)));
 for(const r of audit.rows.filter(r=>r.id==="MQ97H"||r.id==="RXJ9F")){
  assert.equal(r.impossible,r.misses.filter(m=>m.lateBy>=5).length);
  assert.ok(r.impossible>2*Math.floor(r.days/100));
 }
});
test("calculator chooses Hanafi explicitly and rejects mismatched options",()=>{
 const p={...option,latitude:78.2186,longitude:15.64007,timezone:"Arctic/Longyearbyen",date:"2027-02-19"};
 for(const patch of [{madhab:"standard"},{method:"mwl"}])
  assert.throws(()=>calculatePrayerEvents({...p,...patch}),RangeError);
 const {get,select,point}=calculator();
 point(p.date,p.latitude,p.longitude,p.timezone);
 select("moonsighting-red-hanafi");
 const original=get("times").innerHTML.match(/\d\d:\d\d/g);
 assert.equal(original[4],"12:22");
 assert.equal(select("moonsighting-red-hanafi-local-asr").madhab,"hanafi");
 assert.deepEqual(get("times").innerHTML.match(/\d\d:\d\d/g),original.with(4,"12:21"));
});
import follow from "../site/calendar/review/holdout74.json" with {type:"json"};
import sweep from "../site/calendar/review/polar74.json" with {type:"json"};
test("four additional calendars verify the remaining Hanafi changes, including the independent 60-second exception",()=>{
 const all=[...audit.rows,...follow.rows];
 assert.equal(sweep.sites.length,578);
 assert.equal(sweep.days,1461);
 assert.deepEqual(sweep.sites.filter(r=>r.changed).map(r=>[r.id,r.changed]),[["MQ97H",290],["RXJ9F",275]]);
 for(const {id,changed} of sweep.sites.filter(r=>r.changed)){
  const rows=all.filter(r=>r.id===id);
  assert.deepEqual(rows.map(r=>r.year).sort(),[2025,2026,2027,2028]);
  assert.equal(rows.reduce((n,r)=>n+r.changed,0),changed);
 }
 assert.deepEqual(all.flatMap(r=>r.overMinute).map(r=>[r.date,r.jpl.toFixed(2)]),[["2027-08-17","60.03"]]);
 for(const r of follow.rows){
  const {latitude,longitude,timezone,year}=r;
  const before=[],after=[];
  assert.ok(!r.loss&&!r.unverified);
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
   const p={...option,latitude,longitude,timezone,date};
   const a=calculatePrayerEvents({...p,moonsightingProfile:"red-hanafi"});
   const b=calculatePrayerEvents(p);
   assert.deepEqual({...b,asr:a.asr},a);
   before.push(a.asr);after.push(b.asr.utcMinute);
   if(date==="2027-08-17")assert.deepEqual([a.asr.time,b.asr.time],["18:44","18:45"]);
  }
  assert.equal(hash(before),r.digest);
  assert.equal(hash(after),r.trial);
 }
});
