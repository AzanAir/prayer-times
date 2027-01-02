import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {revised} from "../research/moscow136-plan.mjs";
import {digest} from "../research/moscow137.mjs";
import {calculateMoscowTimetableTrial} from "../dist/index.js";
test("Moscow 2019 holdout preserves the April Fajr regression and remains outside the trial",()=>{
 const data=JSON.parse(readFileSync(new URL("../site/calendar/review/moscow138.json",import.meta.url)));
 const rows=revised(2019);
 assert.equal(rows.length,365);
 assert.equal(digest(rows),data.plan);
 assert.equal(data.plan,"a59a6fbac120203ae9e6c9362e3e800dc65670d2e557e04aa27578291524fbf7");
 assert.deepEqual(data.scores.map(r=>r.candidate[2]),Array(6).fill(365));
 assert.deepEqual(data.worse,[{date:"2019-04-25",event:"fajr",x:-1,y:2}]);
 assert.throws(()=>calculateMoscowTimetableTrial({date:"2019-04-25",mode:"retain-close"}),RangeError);
});
