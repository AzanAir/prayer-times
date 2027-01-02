import test from "node:test";
import assert from "node:assert/strict";
import {fixed,cover} from "../research/moscow139-plan.mjs";
import {digest} from "../research/moscow137.mjs";
import report from "../site/calendar/review/moscow139.json" with {type:"json"};
test("Frozen Moscow spring forecast fails transfer to 2018 at both twilights",()=>{
 const r=report.years[0];
 assert.equal(r.digest,"086b75e7c9308e21ec2ad3588ef6a76671912b32904e55543db3fd346c6b71cd");
 for(const y of report.years)assert.equal(digest(fixed(y.year)),y.digest);
 assert.deepEqual(r.scores.map(s=>s.candidate[3]),[244,365,365,365,365,250]);
 assert.equal(r.scores[0].worse,20);
 assert.equal(report.years[1].scores[0].worse,2);
});
test("May 14 alternative stays separate from the independent test and records its losses",()=>{
 for(const y of report.spring)assert.equal(digest(cover(y.year)),y.digest);
 assert.equal(report.spring[0].worse,19);
 const later=report.spring.slice(1);
 const sum=f=>later.reduce((s,y)=>s+f(y),0);
 assert.deepEqual([sum(y=>y.days),sum(y=>y.original[1]),sum(y=>y.candidate[1]),sum(y=>y.worse),sum(y=>y.worseThanPoint)],[212,190,210,0,0]);
});
