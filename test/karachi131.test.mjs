import test from "node:test";
import assert from "node:assert/strict";
import {calculateDawatDhuhrTrial} from "../dist/index.js";
import report from "../site/calendar/review/karachi131.json" with {type:"json"};
test("Dawat leap-day comparison retains the printed repetition and the real calendar date",()=>{
 const {rows}=report;
 assert.deepEqual(rows.map(r=>r.sameColumns),[1,7,7,7,7,7]);
 assert.deepEqual(rows.map(r=>r.trialError),[7,5,-38,-14,17,-6]);
 for(const r of rows){
  assert.deepEqual(r.duplicates,r.site==="karachi"?[]:["02-29"]);
  const minute=d=>calculateDawatDhuhrTrial({date:"2028-02-"+d,site:r.site}).utcMinute;
  assert.equal(60*(minute(29)-minute(28)-1440),r.trialError-r.previousDayError);
  assert.throws(()=>calculateDawatDhuhrTrial({date:"2027-02-29",site:r.site}),RangeError);
 }
});
