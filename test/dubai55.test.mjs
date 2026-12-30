import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/dubai55.json",import.meta.url)));
test("Only new IACAD city dates count in the non-Ramadan index check",()=>{
 assert.equal(report.days,56);
 assert.deepEqual(report.repeat,["2024-01-21","2024-01-24"]);
 assert.deepEqual(Object.values(report.byMonth).map(o=>o.days),[13,5,16,2,10,10]);
 assert.deepEqual(report.score.map(a=>a[3]),[54,55,56,54,56,56]);
 for(const [k,row] of report.score.entries()){
   assert.equal(report.ephemerisAgreement[k][1],56);
   for(const [i,t] of row.entries())assert.equal(t,Object.values(report.byMonth).reduce((sum,m)=>sum+m.score[k][i],0));
 }
});
test("Five disputed readings stay in the totals and no time zone adjustment is made",()=>{
 const misses=report.misses.filter(m=>Math.abs(m.delta)>3);
 assert.deepEqual(misses.map(m=>m.delta),[-9,-9,9,9,61]);
 assert.deepEqual(misses.at(-1).minusAdjacentMean,[-60,-59.5,-60]);
 assert.equal(report.point.timezone,"Asia/Dubai");
 assert.equal(report.point.id,"QLB6B");
 assert.equal(report.evidence,"indexed rows only");
});
