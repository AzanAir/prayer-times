import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {replay,digest} from "../research/moscow137.mjs";
import {calculatePrayerEvents,calculateMoscowTimetableTrial} from "../dist/index.js";
import {point,times} from "../research/moscow110-plan.mjs";
const {years,jumps,fallback}=JSON.parse(readFileSync(new URL("../site/calendar/review/moscow137.json",import.meta.url)));
test("Moscow chronological replay covers every day and keeps both forecasts reproducible",()=>{
 assert.equal(years.length,8);
 for(const [i,y] of years.entries()){
  assert.equal(y.year,2020+i);
  const rows=replay(y.year);
  assert.equal(y.days,rows.length);
  assert.equal(y.digest,digest(rows));
  assert.deepEqual(y.worse,Array(6).fill(0));
  assert.deepEqual(y.safe.map(a=>a[3]),Array(6).fill(y.days));
  y.safe.forEach((hits,k)=>hits.forEach((v,n)=>assert.ok(v>=y.base[k][n]&&v<=y.days)));
 }
 assert.equal(years.reduce((s,y)=>s+y.days,0),2588);
 assert.equal(years.flatMap(y=>y.better).reduce((a,b)=>a+b),8008);
 assert.deepEqual(years.flatMap(y=>y.safe).reduce((a,b)=>a.map((n,k)=>n+b[k]),[0,0,0,0]),[7889,15178,15527,15528]);
});
test("Moscow historical Fajr transition has source support, February fallback remains hypothetical",()=>{
 assert.deepEqual(jumps,[{date:"2023-01-01",key:"fajr",model:-15,observed:-14}]);
 const date="2027-02-01";
 assert.throws(()=>calculateMoscowTimetableTrial({date,mode:"retain-close"}),RangeError);
 const jan=replay(2027).at(-1)[2];
 assert.deepEqual(times(calculatePrayerEvents({...point,date})).map((n,k)=>n-jan[k]),fallback);
 assert.equal(fallback[0],14);
});
