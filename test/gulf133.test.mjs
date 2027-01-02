import test from "node:test";
import assert from "node:assert/strict";
import {forecast,hash} from "../research/gulf133.mjs";
import report from "../site/calendar/review/gulf133.json" with {type:"json"};
test("Bahrain 2024 retains separate uncertain dates and distinguishes the two twilight rules",()=>{
 const {rows}=report;
 assert.equal(rows.length,8);
 for(const r of rows){
  assert.deepEqual(r.indices,Array.from({length:30},(_,i)=>i).filter(i=>(i<10||i>=20)===r.dated));
  const series=forecast(r.mode,r.indices);
  assert.equal(hash(JSON.stringify(series)),r.digest);
  const n=r.indices.length;
  const fixed=r.mode.endsWith("gulf");
  if(fixed)assert.ok(series.every(s=>s[5]-s[4]===90));
  assert.deepEqual(r.events.map(e=>e.hits[3]),fixed?[0,n,n,n,n,0]:[n,n,n,n,n,n]);
  if(r.dated)assert.deepEqual(r.gap,[75,78]);
 }
 assert.deepEqual(rows[3].events.map(e=>e.hits[1]),[20,20,20,20,20,12]);
});
