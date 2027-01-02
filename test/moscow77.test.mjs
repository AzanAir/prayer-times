import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import review from "../site/calendar/review/moscow77.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const point={method:"russia",timezone:"Europe/Moscow",latitude:55.741469,longitude:37.615561};
test("Moscow January 2023 and December 2023–24 preserve point matches and both Asr choices",()=>{
 assert.deepEqual(review.rows.map(r=>r.month),["2023-01","2023-12","2024-12"]);
 for(const r of review.rows){
  const values=[];
  for(let i=1;i<=31;i++){
   const date=r.month+"-"+String(i).padStart(2,"0");
   const e=trial({date});
   const base=calc({...point,date});
   assert.deepEqual(e,trial({date,mode:"retain-close"}));
   assert.deepEqual(e.isha,base.isha);
   assert.deepEqual(e.asr,base.asr);
   assert.deepEqual(trial({date,madhab:"hanafi"}),{...e,asr:calc({...point,date,madhab:"hanafi"}).asr});
   assert.equal(e.fajr.utcMinute-e.imsak.utcMinute,10);
   values.push(review.keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180));
   if(i===1||i===31){
    const {get}=calculator("?moscowTrial=1&date="+date,i===1);
    assert.equal(get("answer").hidden,false);
    assert.ok(get("times").innerHTML.includes(e.dhuhr.time));
   }
  }
  assert.equal(createHash("sha256").update(JSON.stringify(values)).digest("hex"),r.engine);
  assert.ok(r.scores.selected.every(s=>s.worse===0&&s.hits[2]===31));
  assert.deepEqual(r.scores.selected,r.month==="2023-01"?r.scores.retained:r.scores.autumn);
 }
 for(const date of ["2019-12-31","2027-02-01","2027-12-01"])
  assert.throws(()=>trial({date}),RangeError);
});
test("December noon margin fails transfer to later Moscow calendars",()=>{
 const misses=review.rows.flatMap(r=>r.misses);
 assert.equal(misses.length,12);
 assert.ok(misses.every(r=>r.key==="dhuhr"&&r.delta===-2));
 assert.deepEqual(misses.map(r=>r.date),review.noon.flatMap(y=>y.outside.map(r=>r[0])));
 assert.deepEqual(review.noon.map(r=>r.current[1]),[30,20,31,31]);
 assert.equal(review.noon.reduce((s,y)=>s+y.lost,0),75);
 assert.ok(review.noon.every(r=>r.later[1]===31&&r.peakSeconds<=31));
});
test("Moscow 2020–27 calendar accepts only studied dates and preserves order for both Asr choices",()=>{
 const intervals=[
  ["2020-01-01","2027-01-31"]
 ];
 let accepted=0,rejected=0;
 for(let t=Date.UTC(2020,0,1);t<Date.UTC(2028,0,1);t+=86400000){
  const date=new Date(t).toISOString().slice(0,10);
  if(!intervals.some(([lo,hi])=>lo<=date&&date<=hi)){
   assert.throws(()=>trial({date}),/requires a studied calendar date/,date);
   rejected++;
   continue;
  }
  for(const mode of ["retain-close","reconstruction"]){
   const e=trial({date,mode}),h=trial({date,mode,madhab:"hanafi"});
   assert.deepEqual({...e,asr:h.asr},h,date);
   assert.ok(h.asr.utcMinute>e.asr.utcMinute,date);
   for(const z of [e,h]){
    const times=["imsak",...review.keys].map(k=>z[k].utcMinute);
    assert.ok(times.every((v,i)=>!i||v>times[i-1]),date);
   }
  }
  accepted++;
 }
 assert.deepEqual([accepted,rejected],[2588,334]);
});
