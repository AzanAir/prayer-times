import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {runInNewContext} from "node:vm";
import {calculateJakimHistoricalZone as historical,calculateJakimZoneEvents} from "../dist/index.js";
import {calculator,site} from "./calculator-helper.mjs";
const rows=JSON.parse(site("calendar/review/kelantan87.json"));
const browser=runInNewContext(site("engine.js")+"\nAzanAir");
test("Kelantan 2021 · two full calendars retain inconsistent reference entries",()=>{
 assert.deepEqual(rows.map(r=>r.events.map(e=>e.counts[3])),[[363,361,364,364,364,364],[364,365,360,364,362,362]]);
 const outliers=rows.flatMap(r=>r.outliers);
 assert.equal(outliers.filter(r=>r.conflict&&[719,720].includes(Math.abs(r.delta))).length,22);
 assert.deepEqual(outliers.filter(r=>!r.conflict).map(r=>[r.date,r.key,r.delta,r.reminder]),[
  ["2021-10-10","fajr",10,true],["2021-03-18","isha",-2,false]
 ]);
 for(const r of rows){
  assert.ok(r.events.every(e=>e.solar[1]===365&&e.max<=1));
  const point=r.zone==="KTN01"?{latitude:6+1/60,longitude:101+59/60}:{latitude:4.95,longitude:101.5};
  const h=createHash("sha256");
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2021,0,i+1)).toISOString().slice(0,10);
   const options={date,zone:r.zone};
   const actual=historical(options);
   assert.deepEqual(actual,calculateJakimZoneEvents({date,points:[point],jakimRegion:"kelantan"}));
   assert.equal(JSON.stringify(actual),JSON.stringify(browser.calculateJakimHistoricalZone(options)));
   h.update(JSON.stringify(actual));
  }
  assert.equal(h.digest("hex"),r.digest);
 }
});
test("Kelantan 2021 · both languages distinguish station estimates from archive errors",()=>{
 for(const lang of [false,true])for(const zone of ["KTN01","KTN02"]){
  const {get}=calculator("?jakimZone="+zone+"&date=2021-10-10",lang);
  assert.match(get("source").textContent,/calculateJakimHistoricalZone/);
  assert.match(get("warning").textContent,lang?/sırası bozuk/:/out of order/);
  assert.equal(get("answer").hidden,false);
 }
});
