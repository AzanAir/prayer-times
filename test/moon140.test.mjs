import test from "node:test";
import assert from "node:assert/strict";
import {forecast,hash} from "../research/moon140-plan.mjs";
import report from "../site/calendar/review/moon140.json" with {type:"json"};
import paired from "../site/calendar/review/moon123.json" with {type:"json"};
test("White twilight predictions reproduce both Asr choices on six continents",()=>{
 assert.deepEqual(report.rows.map(r=>r.countryCode).sort(),["BR","CA","FI","ID","KE","NZ"]);
 for(const r of report.rows){
  const pair=paired.rows.find(p=>p.id===r.id&&p.year===r.year);
  assert.equal(r.url,pair.url.replace("method=0","method=1"));
  assert.equal(r.days,365);
  assert.equal(hash(JSON.stringify(forecast(r))),r.digest);
  assert.equal(r.corrected,r.countryCode==="NZ"?2:0);
  for(const h of [0,1]){
   assert.deepEqual(r.checked[h].map(s=>s[1]),Array(6).fill(365));
   assert.deepEqual(r.raw[h].map(s=>s[1]),Array(6).fill(365-r.corrected));
   assert.deepEqual(r.checked[h].slice(0,5),[...pair.other.slice(0,3),h?pair.hanafi:pair.other[3],pair.other[4]]);
   assert.deepEqual(r.checked[h][5],r.checked[0][5]);
  }
 }
 assert.equal(report.rows.reduce((s,r)=>s+r.gap,0),679);
});
