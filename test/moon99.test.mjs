import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
import tables from "../site/calendar/review/moon99.json" with {type:"json"};
const calc=createCatalogCalculator(tables);
const method="moonsighting";
test("Three additional committee calendars reproduce all seven frozen columns",()=>{
 assert.deepEqual(tables.map(r=>r.id),["BJU89","A9PTY","5ACS4"]);
 for(const r of tables){
  const saved=[];
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
   const a=calc(r.id,{method,date}),b=calc(r.id,{method,date,madhab:"hanafi"});
   assert.deepEqual({...a,asr:b.asr},b);
   saved.push([date,...[a.fajr,a.sunrise,a.dhuhr,a.asr,b.asr,a.maghrib,a.isha].map(t=>t.utcMinute)]);
  }
  assert.equal(createHash("sha256").update(JSON.stringify(saved)).digest("hex"),r.prediction);
  assert.deepEqual(r.shifts,r.id==="5ACS4"?[{date:"2026-04-04",shift:60},{date:"2026-10-03",shift:-60}]:[]);
  for(let i=0;i<7;i++){
   assert.equal(r.now[i][1],365);
   assert.equal(r.printed[i][1],365-r.shifts.length);
   assert.deepEqual(r.loss[i],[0,0,0,0]);
  }
  for(const [same,one] of r.solar)assert.equal(same+one,1826);
 }
});
test("Exact point guards preserve explicit twilight, date limits and manual choices",()=>{
 for(const r of tables)for(const date of ["2025-12-31","2026-01-01","2028-02-29","2030-12-31","2031-01-01"]){
  const q={method,date},a=calc(r.id,q),b=calc(r.id,{...q,catalogProfile:"standard"});
  assert.deepEqual(calc(r,q),b);
  assert.deepEqual({...a,dhuhr:b.dhuhr,maghrib:b.maghrib},b);
  const local=date>="2026"&&date<"2031";
  assert.equal(a.dhuhr.utcMinute-b.dhuhr.utcMinute,local?5:0);
  assert.equal(a.maghrib.utcMinute-b.maghrib.utcMinute,local?3:0);
  for(const moonsightingProfile of ["method-2","white-standard"]){
   assert.deepEqual(calc(r.id,{...q,moonsightingProfile}),calculatePrayerEvents({...r,...q,moonsightingProfile}));
  }
  for(const patch of [{id:"other"},{countryCode:"ZZ"},{latitude:r.latitude+.000001},{longitude:r.longitude+.000001},{timezone:"UTC"}]){
   const p={...r,...patch};
   assert.deepEqual(createCatalogCalculator([p])(p.id,q),calculatePrayerEvents({...p,...q}));
  }
 }
});
import {calculator} from "./calculator-helper.mjs";
test("Research examples select the intended offline city and committee method",()=>{
 for(const r of tables){
  const date="2026-06-21";
  const {get}=calculator("?catalogId="+r.id+"&date="+date);
  assert.equal(get("method").value,method);
  assert.ok(get("city").value.endsWith(r.id));
  const e=calc(r.id,{method,date});
  for(const key of ["fajr","sunrise","dhuhr","asr","maghrib","isha"])assert.ok(get("times").innerHTML.includes(e[key].time),r.id+" "+key);
 }
});
