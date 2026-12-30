import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculateMoscowTimetableTrial} from "../dist/index.js";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/russia48.json",import.meta.url)));
test("Moscow 2023 is a new transfer check, independent of the two modern fitted calendars",()=>{
  const {scores,geometry2023,transition}=report;
  assert.equal(scores[2023].days,30);
  assert.deepEqual(scores[2023].v25Within3,[27,30,30,30,30,30]);
  assert.deepEqual(scores[2023].v26Within3,[26,30,30,30,30,30]);
  assert.deepEqual(geometry2023.map(g=>g.first26Within3),[0,26]);
  assert.deepEqual(transition.slice(1).map(d=>d.printedDayChange),[-1,-1,-1,-1]);
  assert.deepEqual(transition.slice(1).map(d=>d.v25Error),geometry2023[1].final4Errors);
  assert.equal(scores[2025].v26Loss3[5],3);
  assert.equal(scores[2020].v25Within3[0]+scores[2021].v25Within3[0],0);
});
test("Secondary 2027 forecasts are separate and do not extend the trial",()=>{
  assert.equal(report.secondary2027.days,12);
  assert.equal(report.scores[2027],undefined);
  for(const date of ["2023-04-17","2023-04-21","2027-01-01","2027-07-01"]){
    assert.throws(()=>calculateMoscowTimetableTrial({date}),/studied calendar date/);
  }
});
