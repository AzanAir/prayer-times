import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import {point,times} from "../research/moscow110-plan.mjs";
import {calculator} from "./calculator-helper.mjs";
import report from "../site/calendar/review/moscow116.json" with {type:"json"};
test("Moscow spring reconstruction uses only reviewed 2022–24 dates and retains close clocks",()=>{
 assert.equal(report.repeats,10);
 assert.deepEqual(report.rows.map(r=>r.days),[32,30,51]);
 for(const r of report.rows){
  const outputs=[];
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.parse(r.start)+86400000*i).toISOString().slice(0,10);
   const original=times(calc({...point,date})),raw=times(trial({date})),safe=times(trial({date,mode:"retain-close"}));
   assert.deepEqual(safe,raw.map((v,k)=>Math.abs(v-original[k])<=1?original[k]:v));
   outputs.push([date,original,raw,safe]);
   if(i===0||i===r.days-1){
    const {get}=calculator("?moscowTrial=1&date="+date,i===0);
    assert.equal(get("answer").hidden,false);
    assert.ok(get("times").innerHTML.includes(trial({date,mode:"retain-close"}).fajr.time));
   }
  }
  assert.equal(createHash("sha256").update(JSON.stringify(outputs)).digest("hex"),r.digest);
  assert.ok(r.events.every(e=>e.max<=2&&!e.worse&&e.safe[3]===r.days));
 }
 for(const date of ["2022-03-31","2022-05-03"])
  assert.doesNotThrow(()=>trial({date}));
});
