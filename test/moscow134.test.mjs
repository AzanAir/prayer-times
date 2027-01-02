import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {annual,forecasts} from "../research/moscow134.mjs";
import {predict} from "../research/moscow110-plan.mjs";
import report from "../site/calendar/review/moscow134-year.json" with {type:"json"};
import transfer from "../site/calendar/review/moscow134.json" with {type:"json"};
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
test("Moscow 2023 completes the nine-day gap with the existing spring rule",()=>{
 const values=Array.from({length:365},(_,i)=>{
  const date=new Date(Date.UTC(2023,0,i+1)).toISOString().slice(0,10);
  const {base,local}=forecasts(date);
  if(i>=111&&i<120)assert.deepEqual(local,predict(date,118).safe);
  return [date,base,local];
 });
 assert.equal(hash(values),report.digest);
 assert.deepEqual(report.extra.safe.map(h=>h[1]),[9,9,9,9,9,8]);
 assert.deepEqual(report.outliers,[{date:"2023-04-27",event:"isha",delta:-3}]);
 assert.ok(report.total.safe.every(h=>h[3]===365));
 assert.ok(report.total.worse.every(n=>n===0));
});
test("Moscow transfer separates solar geometry and summer fractions",()=>{
 for(const r of transfer.years){
  assert.equal(hash(annual(r.year)),r.digest);
  assert.ok(r.modes.local.worse.every(n=>n===0));
  assert.ok(r.modes.local.hits.every(h=>h[2]===r.days));
 }
 assert.deepEqual(transfer.years.map(r=>r.modes.early_linear.hits[5][3]),[322,365,359]);
});
