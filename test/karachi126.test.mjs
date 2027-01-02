import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDawatDhuhrTrial as trial} from "../dist/index.js";
import report from "../site/calendar/review/karachi126.json" with {type:"json"};
import sweep from "../site/calendar/review/karachi126-sweep.json" with {type:"json"};
import {series} from "../research/karachi126-events.mjs";
import {shadows} from "../research/karachi126-asr.mjs";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
test("Dawat transfer keeps four complete forecasts and all leap-day deviations",()=>{
 assert.equal(report.rows.length,4);
 for(const r of report.rows){
  const args=[r.latitude,r.longitude,r.margin];
  assert.equal(hash(series(...args,...r.allowances)),r.forecast);
  assert.equal(hash(shadows(...args)),r.asrDigest);
  assert.equal(r.days,366);
  assert.deepEqual(r.outliers.map(o=>o.md),["02-29"]);
  assert.equal(r.noon.hits[0],365);
  assert.equal(r.clocks[2].hits[1],365);
  assert.equal(r.asr[0].hits[3],0);
  assert.equal(r.asr[1].hits[3],366);
 }
});
test("Dawat returns one estimated event, respects date bounds and retains local civil time",()=>{
 assert.equal(sweep.rows.length,6);
 assert.equal(sweep.locations,8490);
 for(const r of sweep.rows){
  const {site}=r,start=site==="karachi"?2008:2010;
  const times=[];
  for(let i=0;i<366;i++){
   const date=new Date(Date.UTC(2028,0,i+1)).toISOString().slice(0,10);
   const e=trial({site,date});
   assert.equal(e.estimated,true);
   assert.equal(e.dayOffset,0);
   times.push([date,e.time]);
  }
  assert.equal(hash(times),r.digest);
  assert.equal(r.days,366);
  assert.equal(r.exact+r.losses.length,366);
  assert.ok(r.max<=38);
  for(const date of [start+"-01-01",(start+25)+"-12-31"])assert.equal(trial({date,site}).estimated,true);
  for(const date of [(start-1)+"-12-31",(start+26)+"-01-01","2027-02-29","2028-04-31"])assert.throws(()=>trial({site,date}),RangeError);
 }
 for(const site of [null,undefined,"constructor","__proto__","Karachi","VSUY9"])assert.throws(()=>trial({date:"2028-01-01",site}),RangeError);
 for(const year of [2008,2009,2010]){
  const date=year+"-07-01",e=trial({site:"karachi",date});
  assert.equal(e.time.slice(0,2),year<2010?"13":"12");
  assert.equal(parseInt(e.time)*60+Number(e.time.slice(-2))-e.utcMinute+Date.parse(date)/60000,year<2010?360:300);
 }
});
