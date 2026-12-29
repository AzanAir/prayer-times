import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const {rows,checks}=JSON.parse(readFileSync(new URL("../site/calendar/review/regions45.json",import.meta.url)));
const byId=id=>rows.find(r=>r.id===id);
const total=a=>a.reduce((x,y)=>x+y,0);
test("Doha excludes 30 duplicate dates and retains the three comparison points separately",()=>{
 for(const id of ["NPZJS","map","city"]){
  const evening=byId(id+"Evening");
  assert.equal(evening.days,59);
  assert.deepEqual(evening.within.slice(0,4),evening.raw.slice(0,4));
  assert.deepEqual(evening.within.slice(4),[59,59]);
  assert.equal(total(evening.exactLost)+total(evening.lost),0);
  assert.equal(total(byId(id).within),354);
  assert.equal(total(byId(id+"Rounded").within),354);
 }
 assert.equal(total(byId("NPZJS").raw),211);
 assert.equal(total(byId("NPZJSEvening").within),329);
 assert.deepEqual(byId("NPZJS").exactLost,[1,0,0,0,0,0]);
});
test("Moscow date-preserving policy swaps fail differently in each direction",()=>{
 for(const year of [2025,2026]){
  const r=byId("moscow"+year);
  assert.equal(r.days,365);
  assert.equal(total(r.raw),2190);
  assert.equal(total(r.within)+total(r.lost),2190);
 }
 assert.deepEqual(byId("moscow2025").lost,[26,0,0,0,0,41]);
 assert.deepEqual(byId("moscow2026").lost,[17,0,0,0,2,42]);
});
test("Kairouan 2024 independent dates separate twilight from sunset-only correction",()=>{
 const a=byId("kairouanAll"),b=byId("kairouanSet");
 assert.equal(a.days,4);
 assert.deepEqual(a.raw,b.raw);
 assert.deepEqual([total(a.raw),total(a.within),total(b.within),total(a.exact)],[16,24,18,22]);
 for(const r of [a,b])assert.equal(total(r.lost)+total(r.exactLost),0);
});
test("PyEphem independently checks both Doha sunset rounding choices",()=>{
 assert.equal(checks.length,3);
 for(const check of checks){
  assert.equal(check.evening,59);
  assert.equal(check.rounded,59);
  assert.ok(check.peakSeconds<1);
 }
});
