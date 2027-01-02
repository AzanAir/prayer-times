import test from "node:test";
import assert from "node:assert/strict";
import {bounds} from "../research/southall128.mjs";
import london from "../site/calendar/review/london51.json" with {type:"json"};
import report from "../site/calendar/review/southall128.json" with {type:"json"};

test("Southall and London office cannot both reach the annual target on one shared clock for four events",()=>{
  assert.deepEqual(bounds(london),report);
  assert.equal(report.days,365);
  assert.equal(report.required,362);
  const rows=report.rows.map(r=>r.limits[2]);
  assert.deepEqual(rows.map(r=>r.conflicts),[12,10,5,6,12,12]);
  assert.deepEqual(rows.map(r=>r.sharedCeiling),[359,360,362,362,359,359]);
  assert.deepEqual(rows.map(r=>r.southallCeiling),[354,355,360,359,353,353]);
  assert.ok(rows.every(r=>r.southallCeiling<report.required));
});
test("Touching intervals allow a shared time and odd conflicts round up",()=>{
  const result=bounds({keys:["fajr"],all:{days:3,officeTrial:[[3,3,3,3]],
    differences:[6,-7,0].map((delta,date)=>({date,key:"fajr",office:1,southall:1+delta}))}});
  assert.deepEqual(result.rows[0].limits[2],{minutes:3,conflicts:1,sharedCeiling:2,officeHits:3,southallCeiling:2});
});
