import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import review from "../site/calendar/review/moscow110.json" with {type:"json"};
const point={latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"};
test("Moscow, May 2023 and 2024: all six columns and the June handover",()=>{
 assert.equal(review.hashes["moscow110/first.txt"],review.hashes["moscow110/second.txt"]);
 assert.deepEqual(review.rows.map(r=>r.events[5].first[3]),[20,22]);
 for(const r of review.rows){
  assert.ok(r.events.every(e=>e.safe[3]===31&&e.max<=2&&!e.worse.length));
  assert.equal(r.events.reduce((n,e)=>n+e.safe[1],0),r.year===2023?175:170);
  const output=[];
  for(let i=1;i<=31;i++){
   const date=r.year+"-05-"+String(i).padStart(2,"0"),pair=[];
   const base=calc({...point,date});
   for(const mode of ["reconstruction","retain-close"]){
    const e=trial({date,mode});
    assert.deepEqual(e.asr,base.asr);
    assert.equal(e.fajr.utcMinute-e.imsak.utcMinute,10);
    pair.push(review.keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180));
    if(mode==="retain-close")for(const [j,key] of review.keys.entries()){
     const minute=base[key].utcMinute-Date.parse(date)/60000+180;
     if(Math.abs(pair[0][j]-minute)<=1)assert.deepEqual(e[key],base[key]);
    }
   }
   output.push(pair);
   if(i===1||i===31){
    const {get}=calculator("?moscowTrial=1&date="+date,i===1);
    assert.equal(get("answer").hidden,false);
    assert.ok(get("times").innerHTML.includes(trial({date,mode:"retain-close"}).isha.time));
   }
  }
  assert.equal(createHash("sha256").update(JSON.stringify(output)).digest("hex"),r.digest);
  const last=trial({date:r.year+"-05-31"}),first=trial({date:r.year+"-06-01"});
  assert.equal(first.fajr.utcMinute-last.fajr.utcMinute,1439);
  assert.equal(first.isha.utcMinute-last.isha.utcMinute,1441);
  if(r.year===2023)assert.doesNotThrow(()=>trial({date:"2023-04-30"}));
  else assert.equal(trial({date:"2024-05-01"}).fajr.utcMinute-trial({date:"2024-04-30"}).fajr.utcMinute,1439);
 }
});
