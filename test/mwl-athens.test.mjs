import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
test("Athens MWL counts each day once and preserves the independent solar control",()=>{
  const results=JSON.parse(readFileSync(new URL("../site/calendar/review/mwl-athens.json",import.meta.url)));
  assert.deepEqual(results.map(r=>r.days),[366,365,365]);
  assert.equal(results[1].duplicate.days,29);
  assert.deepEqual(results.map(r=>r.printed[0][1]),[323,320,305]);
  assert.deepEqual(results.map(r=>r.catalog[0][1]),[323,321,307]);
  for(const r of results)for(const key of ["printed","catalog","solar","engineSolar"]){
    assert.equal(r[key].length,6);
    r[key].forEach((counts,i)=>{
      assert.equal(counts[key==="engineSolar"?1:2],r.days);
      assert.equal(counts[3],r.days);
      assert.equal(Object.values(r.hist[key][i]).reduce((a,b)=>a+b),r.days);
    });
  }
});
