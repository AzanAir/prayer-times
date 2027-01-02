import test from "node:test";
import assert from "node:assert/strict";
import {calculator,site} from "./calculator-helper.mjs";
const {rows}=JSON.parse(site("calendar/review/marl80.json"));
test("Marl · four daytime leaders match summer twilight but lose exact events",()=>{
 const ranked=rows.toSorted((a,b)=>b.q1-a.q1);
 assert.equal(ranked.length,11);
 assert.equal(ranked[0].id,"hammBossendorf");
 assert.equal(ranked[0].q1,356);
 assert.ok(ranked.slice(0,4).every(r=>r.summer[1]===246&&r.annual[1]===730&&r.lost>0));
 assert.ok(ranked.slice(4).every(r=>r.summer[3]<246));
 assert.deepEqual(rows.find(r=>r.id==="catalog").annual,[385,484,485,500]);
});
for(const id of ["catalog","geoHamm"])for(const tr of [true,false]){
 test("Marl · manual comparison "+id+" · "+(tr?"tr":"en"),()=>{
  const {get}=calculator("?marlPoint="+id,tr);
  assert.equal(get("method").value,"diyanet-experimental");
  assert.equal(get("city").value,"");
  assert.equal(get("country").value,"DE");
  assert.equal(get("zone").value,"Europe/Berlin");
  assert.equal(get("worldPolicy").value,"seasonal");
  assert.deepEqual(["lat","lon"].map(k=>Number(get(k).value)),rows.find(r=>r.id===id).point);
  const expected=id==="catalog"?["03:52","22:54"]:["03:46","22:59"];
  assert.deepEqual([...get("times").innerHTML.matchAll(/<b>(.*?)<\/b>/g)].map(m=>m[1]),
   [expected[0],"05:23","13:33","17:48","21:33",expected[1]]);
 });
}
