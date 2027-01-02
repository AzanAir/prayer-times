import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {runInNewContext} from "node:vm";
import {calculateJakimHistoricalZone as historical,calculateJakimZoneEvents} from "../dist/index.js";
import {calculator,site} from "./calculator-helper.mjs";
const rows=JSON.parse(site("calendar/review/kelantan84.json"));
const browser=runInNewContext(site("engine.js")+"\nAzanAir");
test("Kelantan 2020 · both stations keep the 23 contested dates in the annual comparison",()=>{
 assert.deepEqual(rows.map(r=>[r.zone,r.available,r.allYearFajr]),[
  ["KTN01",366,[296,366,366,366]],["KTN02",343,[277,343,343,345]]
 ]);
 for(const r of rows){
  const {zone}=r;
  const h=createHash("sha256");
  const point=zone==="KTN01"?{latitude:6+1/60,longitude:101+59/60}:{latitude:4.95,longitude:101.5};
  assert.deepEqual(r.periods.map(p=>[p.n,p.deg19[1],p.deg18[1]]),[[91,91,0],zone==="KTN01"?[23,23,0]:[23,0,23],[252,0,252]]);
  assert.equal(r.events.length,6);
  assert.ok(r.events.every(e=>e[1]===r.available));
  assert.equal(r.jplWithin1,r.available);
  assert.deepEqual(r.ramadan.map(x=>x[1]),[30,30]);
  let days=0;
  for(let i=0;i<366;i++){
   const date=new Date(Date.UTC(2020,0,i+1)).toISOString().slice(0,10);
   const options={zone,date};
   if(zone==="KTN02"&&i>=91&&i<114){
    for(const f of [historical,browser.calculateJakimHistoricalZone])assert.throws(()=>f(options),/disputed/);
    continue;
   }
   const actual=historical(options);
   assert.equal(JSON.stringify(actual),JSON.stringify(browser.calculateJakimHistoricalZone(options)));
   const current=calculateJakimZoneEvents({date,points:[point],jakimRegion:"kelantan"});
   if(i>=114)assert.deepEqual(actual,current);
   else {
    assert.ok([4,5].includes(current.fajr.utcMinute-actual.fajr.utcMinute));
    assert.deepEqual({...actual,fajr:current.fajr,imsak:current.imsak},current);
   }
   assert.equal(actual.fajr.utcMinute-actual.imsak.utcMinute,10);
   h.update(JSON.stringify(actual));
   days++;
  }
  assert.equal(days,r.available);
  assert.equal(h.digest("hex"),r.digest);
 }
});
test("Calculator distinguishes the Jeli gap from both sides of the transition",()=>{
 for(const lang of [false,true]){
  const select=date=>calculator("?jakimZone=KTN02&date=2020-"+date,lang).get;
  for(const s of ["04-01","04-23"])assert.match(select(s)("error").textContent,/1–23/);
  assert.match(select("03-31")("warning").textContent,/19°/);
  assert.match(select("04-24")("times").innerHTML,/05:54/);
  assert.doesNotMatch(select("04-24")("warning").textContent,/19°/);
 }
});
