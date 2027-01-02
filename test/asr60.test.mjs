import {test} from "node:test";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/asr60.json",import.meta.url)));
const {rows,total,follow,aug,anomalies,reversed}=report;
const clock=e=>Number(e.time.slice(0,2))*60+Number(e.time.slice(3));
test("Southall and central London retain both Asr definitions and original coordinates",()=>{
 const hash=createHash("sha256");
 for(const r of [...rows,follow[0],follow[2],aug]){
  const start=r.id.includes("ELM")?r.id.slice(0,4)+"-01-01":r.id.slice(0,7)+"-01";
  for(let n=0;n<r.days;n++){
   const date=new Date(Date.parse(start)+n*86400000).toISOString().slice(0,10);
   const p={date,method:"mwl",latitude:51.497428,longitude:-0.399292,timezone:"Europe/London"};
   const raw=["standard","hanafi"].map(madhab=>clock(calculatePrayerEvents({...p,madhab}).asr));
   const trial=["standard","hanafi"].map(madhab=>clock(calculateLondonTimetableTrial({date,madhab}).asr));
   hash.update(JSON.stringify([date,...raw,...trial]));
  }
 }
 assert.equal(hash.digest("hex"),report.engine);
});
test("December one-shadow geometry at either site matches all days within one minute",()=>{
 const dec=rows.at(-1),s=dec.scores;
 assert.equal(dec.id,"2026-12");
 assert.deepEqual(dec.shiftSeconds,[67.769,67.984]);
 assert.deepEqual(s.postcode.hits,[20,31,31,31]);
 assert.deepEqual(s.centre.hits,[7,31,31,31]);
 for(const probe of [s.postcodeTwo,s.centreTwo,s.londonTwo,s.mwlTwo])assert.equal(probe.hits[3],0);
 assert.deepEqual(s.london.lost,[20,0,0,0]);
 assert.deepEqual(s.london.gained,[8,0,0,0]);
});
test("Annual controls separate the 2027 margin from 2026 and retain all source anomalies",()=>{
 assert.equal(rows.reduce((n,r)=>n+r.days,0),365);
 assert.deepEqual([total.matchOne,total.matchTwo,anomalies.length],[351,0,14]);
 assert.equal(total.sameTrial,0);
 assert.deepEqual(total.scores.london.lost,[111,2,0,1]);
 assert.equal(rows[9].scores.london.lost[3],1);
 for(const [name,score] of Object.entries(total.scores)){
  for(const field of ["hits","lost","gained"])for(let i=0;i<4;i++){
   assert.equal(score[field][i],rows.reduce((n,r)=>n+r.scores[name][field][i],0));
  }
 }
 assert.equal(follow[0].scores.centre.hits[1],365);
 assert.equal(follow[1].scores.centreTwo.hits[1],365);
 assert.equal(follow[2].scores.centrePlus2.hits[1],365);
 assert.equal(follow[3].scores.centreTwoPlus2.hits[1],365);
 assert.equal(aug.days,31);
 assert.equal(reversed,31);
});
