import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const {rows,control}=JSON.parse(readFileSync(new URL("../site/calendar/review/west45.json",import.meta.url)));
test("Portugal keeps the 2027 transfer and the 2026 control distinct",()=>{
 for(const [sample,expected] of [[rows,[1257,1425,10,1421,25]],[control,[1278,1426,9,1424,23]]]){
  const values=Object.values(sample);
  assert.deepEqual(Object.keys(sample).sort(),["C7WAM","HTB7Q","R6JP5","S92GG"]);
  const sum=f=>values.reduce((n,r)=>n+f(r),0);
  assert.deepEqual([sum(r=>r.hits[0][1]),sum(r=>r.trial[1]),sum(r=>r.loss[1]),sum(r=>r.safe[1]),sum(r=>r.safeLoss[0])],expected);
  for(const r of values){
   assert.equal(r.days,365);
   assert.equal(r.hits.length,6);
   assert.equal(r.safeLoss[1],0);
   assert.ok(r.safePeak<55);
   assert.equal(r.hits[2][1],365);
   assert.deepEqual(r.hits[4],r.hits[5]);
  }
 }
});
