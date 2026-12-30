import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import {calculateAmmanTimetableTrial} from "../dist/index.js";
const load=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Amman May Iftaa comparison is a second reading of four existing days",()=>{
 const report=load("jordan51");
 assert.equal(report.sharedDays,4);
 assert.equal(report.same,20);
 assert.equal(report.conflicts.length,4);
 assert.deepEqual(report.trial,[16,24,24,24]);
 const prior=load("jordan48");
 for(const {date,key,iftaaMinusAwqaf,trialMinusIftaa} of report.conflicts){
  assert.equal(prior.anomalies.find(a=>a.date===date&&a.key===key).error,iftaaMinusAwqaf+trialMinusIftaa);
 }
 const predictions=createHash("sha256");
 for(let i=13;i<=16;i++){
  const date="2026-05-"+i;
  const events=calculateAmmanTimetableTrial({date});
  predictions.update([date,...report.keys.map(k=>events[k].utcMinute)].join(",")+"\n");
 }
 assert.equal(predictions.digest("hex"),report.predictions);
});
