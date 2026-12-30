import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculateMoscowTimetableTrial} from "../dist/index.js";
const {correction,digests,counts,overlap,periods,diagnostics,capStudy}=JSON.parse(readFileSync(new URL("../site/calendar/review/russia51.json",import.meta.url)));
test("2024 DUM RF posters overlap on ten April dates, counted once",()=>{
  assert.equal(overlap,10);
  assert.equal(counts.reduce((sum,n)=>sum+n,0)-overlap,113);
  assert.equal(periods.all.days,113);
  assert.deepEqual(periods.ramadanPoster.v25Within3,Array(6).fill(31));
  assert.deepEqual(periods.ramadanPoster.v26Within3,Array(6).fill(31));
  assert.deepEqual(periods.all.v25Within3,[51,113,113,113,113,87]);
  assert.deepEqual(periods.all.v26Within3,[50,113,113,113,113,83]);
  for(const key of ["v25Within3","v26Within3","v25Loss3","v26Loss3"]){
    assert.deepEqual(periods.all[key],periods.spring[key].map((n,i)=>n+periods.july[key][i]));
  }
});
test("Day 107 is a historical hypothesis and fails on recent calendars",()=>{
  assert.equal(diagnostics.fajrMinusOne,26);
  assert.equal(diagnostics.may.dawn115,19);
  assert.equal(diagnostics.july.dawn115,27);
  assert.equal(capStudy[2023].day,"2023-04-17");
  assert.equal(capStudy[2024].day,"2024-04-16");
  assert.deepEqual(Object.values(capStudy).map(g=>g.within3),[30,82,38,38]);
  assert.throws(()=>calculateMoscowTimetableTrial({date:"2024-04-16"}),/studied calendar date/);
});

test("The verified 24 May 2024 Dhuhr correction remains distinct from the original capture",()=>{
  assert.equal(correction.date,"2024-05-24");
  assert.notEqual(correction.previousTranscription,digests["2024.txt"]);
  for(const name of ["v25","v26"]){
    assert.equal(periods.all[name+"Within1"][2],77);
    assert.equal(periods.all[name+"Within3"][2],113);
  }
});
