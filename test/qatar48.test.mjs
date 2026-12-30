import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createCatalogCalculator} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const r=read("qatar48");

test("Doha independent months preserve standard matches and disclose fixed-profile losses",()=>{
 const original=read("local47").dohaModels.upward;
 assert.equal(r.all.days,148);
 assert.equal(r.combinedDays,532);
 assert.equal(original.days+r.all.days,532);
 assert.deepEqual(r.all.catalog.map(a=>a[1]),[130,148,120,115,148,148]);
 for(let j=0;j<6;j++){
  assert.equal(r.all.catalog[j][2]+original.trial[j][2],532);
  assert.deepEqual(r.all.lostVsStandard[j],[0,0,0,0]);
  if(j<4)assert.deepEqual(r.all.catalog[j],r.all.standard[j]);
  else {
   assert.deepEqual(r.all.catalog[j],[119,148,148,148]);
   assert.deepEqual(r.all.fixedThree[j],[62,148,148,148]);
   assert.deepEqual(r.all.lostVsFixed[j],[8,0,0,0]);
  }
 }
 assert.deepEqual(r.fixedExactLosses,[13,14,15,16,24,25,26,27].map(d=>({date:"2025-09-"+d,minutes:-1})));
});

test("Doha 148-day catalog replay verifies sunset ceiling plus two minutes and 90-minute interval",()=>{
 const calculate=createCatalogCalculator([r.point]);
 const dates=new Set();
 for(const m of r.months){
  const hash=createHash("sha256");
  for(let i=0;i<m.days;i++){
   const date=new Date(Date.parse(m.start)+i*86400000).toISOString().slice(0,10);
   assert.ok((date>="2025-07-26"&&date<="2025-11-21")||(date>="2026-03-20"&&date<="2026-04-17"));
   dates.add(date);
   const options={date,method:"qatar"};
   const calc=calculate(r.point.id,options);
   const standard=calculate(r.point.id,{...options,catalogProfile:"standard"});
   const fixed=calculate(r.point.id,{...options,regionalProfile:"doha-evening"});
   assert.equal(calc.maghrib.utcMinute,Date.parse(date)/60000+Math.ceil(new SolarTime(new Date(date),r.point).sunset*60)+2);
   assert.equal(calc.isha.utcMinute-calc.maghrib.utcMinute,90);
   assert.equal(fixed.maghrib.utcMinute-standard.maghrib.utcMinute,3);
   for(const k of r.keys.slice(0,4))assert.deepEqual(calc[k],standard[k]);
   hash.update([date,...r.keys.map(k=>calc[k].utcMinute)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),m.engine);
 }
 assert.equal(dates.size,148);
});
