import test from "node:test";
import assert from "node:assert/strict";
import {calculateDawatDhuhrTrial as trial} from "../dist/index.js";
import {forecast,sources} from "../research/karachi145-plan.mjs";
import {hash} from "../research/karachi126-plan.mjs";
import data from "../site/calendar/review/karachi145.json" with {type:"json"};
import sweep from "../site/calendar/review/karachi145-sweep.json" with {type:"json"};
import earlier from "../site/calendar/review/karachi126-sweep.json" with {type:"json"};
test("Hyderabad and Quetta keep precomputed noon and shadow predictions",()=>{
 assert.equal(hash(JSON.stringify(sources.map(s=>forecast(s)))),data.pin);
 assert.deepEqual(sweep.rows.slice(0,6),earlier.rows);
 assert.equal(sweep.locations,8490);
 for(const p of data.rows){
  assert.deepEqual(p.outliers.map(o=>o.md),["02-29"]);
  assert.equal(p.noon.hits[0],365);
  assert.equal(p.asr[data.modes.indexOf("limb")].hits[2],366);
  const site=p.file,r=sweep.rows.find(s=>s.site===site);
  assert.equal(r.max,30);
  const times=Array.from({length:366},(_,i)=>{
   const date=new Date(Date.UTC(2028,0,i+1)).toISOString().slice(0,10);
   return [date,trial({site,date}).time];
  });
  assert.equal(hash(JSON.stringify(times)),r.digest);
  for(const date of [p.startYear+"-01-01",(p.startYear+25)+"-12-31"])assert.equal(trial({site,date}).estimated,true);
  for(const date of [(p.startYear-1)+"-12-31",(p.startYear+26)+"-01-01"])assert.throws(()=>trial({site,date}),RangeError);
 }
});
