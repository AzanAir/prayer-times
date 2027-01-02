import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial} from "../dist/index.js";
import {times} from "../research/moscow110-plan.mjs";
import {predictions,revised} from "../research/moscow136-plan.mjs";
import report from "../site/calendar/review/moscow136.json" with {type:"json"};
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
test("Moscow 2020–21 stops the spring slopes and preserves all point matches",()=>{
 for(const r of report.years){
  const final=revised(r.year);
  assert.equal(hash(predictions(r.year)),r.plan);
  assert.equal(hash(final),r.digest);
  assert.equal(final.length,r.total.days);
  assert.equal(r.extra.days,r.total.days-30);
  assert.deepEqual(r.diff,[]);
  for(const [date,,safe] of final)assert.deepEqual(times(trial({date,mode:"retain-close"})),safe);
  assert.ok(r.total.safe.every(h=>h[2]===r.total.days));
  assert.ok(r.total.worse.every(n=>n===0));
  assert.ok(r.total.first[0][3]<r.total.days);
 }
});
