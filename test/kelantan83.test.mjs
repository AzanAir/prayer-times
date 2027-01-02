import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {runInNewContext} from "node:vm";
import {calculateJakimHistoricalZone as historical,calculateJakimZoneEvents} from "../dist/index.js";
import {calculator,site} from "./calculator-helper.mjs";
const rows=JSON.parse(site("calendar/review/kelantan83.json"));
const stations={KTN01:{latitude:6+1/60,longitude:101+59/60},KTN02:{latitude:4.95,longitude:101.5}};
test("Kelantan 2018–19 · all six events in both zones and independent solar crossings",()=>{
 const browser=runInNewContext(site("engine.js")+"\nAzanAir");
 assert.deepEqual(rows.map(r=>r.zone+r.year),["KTN012018","KTN012019","KTN022018","KTN022019"]);
 assert.equal(rows.reduce((n,r)=>n+r.reminders,0),1456);
 for(const {zone,year,digest,events,jpl,modernWithin3} of rows){
  assert.equal(modernWithin3,0);
  assert.deepEqual(jpl,{fajr:[365,365],isha:[365,365]});
  assert.equal(events.length,6);
  assert.ok(events.every(e=>e.max===1&&e.counts.slice(1).every(n=>n===365)));
  const h=createHash("sha256");
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
   const full=historical({zone,date});
   const modern=calculateJakimZoneEvents({date,points:[stations[zone]],jakimRegion:"kelantan"});
   assert.equal(full.fajr.utcMinute-full.imsak.utcMinute,10);
   assert.ok([4,5].includes(modern.fajr.utcMinute-full.fajr.utcMinute));
   assert.deepEqual({...full,fajr:modern.fajr,imsak:modern.imsak},modern);
   assert.equal(JSON.stringify(full),JSON.stringify(browser.calculateJakimHistoricalZone({zone,date})));
   h.update(JSON.stringify(full));
  }
  assert.equal(h.digest("hex"),digest);
 }
});
test("Kelantan · unchanged 2022–26 and strict date boundaries",()=>{
 const h=createHash("sha256");
 for(const zone of Object.keys(stations)){
  for(const date of ["2017-12-31","2019-02-29","2021-02-29","2027-01-01"])
   assert.throws(()=>historical({zone,date}),RangeError);
  for(let t=Date.UTC(2022,0,1);t<Date.UTC(2027,0,1);t+=86400000)
   h.update(JSON.stringify(historical({zone,date:new Date(t).toISOString().slice(0,10)})));
 }
 assert.equal(h.digest("hex"),"b7dcfb1b3b5bda4eb9c99d68af955f10ab446b8d2a27e2f88567baa08f99cef6");
});
test("Kelantan · calculator explains the separate historical mode in both languages",()=>{
 for(const lang of [false,true])for(const zone of Object.keys(stations)){
  const {get}=calculator("?jakimZone="+zone+"&date=2019-12-01",lang);
  assert.match(get("source").textContent,/calculateJakimHistoricalZone/);
  assert.match(get("warning").textContent,/19°.*17°/);
  assert.match(get("historyZone").options.find(x=>x.value===zone).textContent,/2018–27/);
  assert.equal(get("answer").hidden,false);
 }
});
