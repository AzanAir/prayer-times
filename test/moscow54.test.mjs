import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculateMoscowTimetableTrial} from "../dist/index.js";
const {groups,source}=JSON.parse(readFileSync(new URL("../site/calendar/review/moscow54.json",import.meta.url)));
test("The official Moscow 2022 sheet includes 30 fasting days and both neighbouring dates",()=>{
 assert.equal(source,"https://t.me/DUM_RF/128");
 assert.equal(groups.all.days,32);
 assert.equal(groups.fasting.days,30);
 assert.deepEqual(groups.fasting.day107.within3,[8]);
 assert.deepEqual(groups.all.day107.within3,[9]);
 assert.equal(groups.all.day107.maxFajr,22);
 assert.deepEqual(groups.through107.day107.within3,[0]);
 assert.deepEqual(groups.after107.day107.within3,[9]);
});
test("The new holdout rules out extending a single existing profile across years",()=>{
 assert.deepEqual(groups.all.old.within1,[32,0,0,32,0,32]);
 for(const m of ["v25","v26"])assert.deepEqual(groups.all[m].within3,[0,32,32,32,32,32]);
 assert.throws(()=>calculateMoscowTimetableTrial({date:"2022-04-17"}),/studied calendar date/);
});
