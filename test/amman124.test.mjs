import test from "node:test";
import assert from "node:assert/strict";
import {calculateAmmanTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import ministry from "../site/calendar/review/amman75.json" with {type:"json"};
import report from "../site/calendar/review/amman124.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const mode="sunrise-only";
test("Amman secondary calendar and unidentified ministry site stay separate",()=>{
 const {years,months,unlabeled}=report;
 assert.equal(Object.keys(months).length,14);
 assert.equal(years[2027].days,365);
 assert.equal(years[2026].days,61);
 assert.equal(unlabeled.days,10);
 assert.deepEqual(unlabeled.difference,[4,10,10,10]);
 for(const [year,r] of Object.entries(years)){
  const group=Object.entries(months).filter(([date])=>date.startsWith(year));
  assert.equal(group.reduce((sum,[,m])=>sum+m.days,0),r.days);
  for(const [,m] of group){
   assert.equal(m.base[1][3],0);
   for(const count of [...m.solar,...m.pair])assert.equal(count[1],m.days);
  }
 }
 assert.equal(years[2027].pair[1][0],264);
 assert.equal(years[2026].pair[1][0],46);
});
test("All 2027 Amman sunrise-only dates preserve both city Asr choices and all other times",()=>{
 for(const madhab of ["standard","hanafi"])for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
  const city=calc({...ministry.station,date,madhab});
  const marka=calc({...ministry.station,date,madhab,latitude:31.98333,longitude:35.98333});
  const result=trial({date,madhab,mode});
  assert.equal(result.sunrise.utcMinute,marka.sunrise.utcMinute-6);
  assert.deepEqual(result,{...city,sunrise:trial({date,madhab}).sunrise});
 }
 for(const tr of [false,true]){
  const {get}=calculator("?ammanTrial=sunrise-only&date=2027-01-01",tr);
  assert.equal(get("answer").hidden,false);
  assert.match(get("source").textContent,/sunrise-only/);
  assert.ok(get("times").innerHTML.includes(trial({date:"2027-01-01",mode}).sunrise.time));
 }
});
