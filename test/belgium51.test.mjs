import {test} from "node:test";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const report=JSON.parse(readFileSync(new URL("../site/calendar/review/belgium51.json",import.meta.url)));
const be=report.regions.BE;
test("Belgium checks a frozen model against 18 name-matched cities with May in Mechelen unobserved",()=>{
  const model=readFileSync(new URL("../research/mwl51-model.mjs",import.meta.url));
  assert.equal(createHash("sha256").update(model).digest("hex"),report.digests["mwl51-model.mjs"]);
  assert.equal(new Set(be.cities.map(c=>c.id)).size,18);
  assert.equal(be.days,18*365-31);
  assert.equal(be.afterMidnight,1146);
  for(const c of be.cities){
    assert(!report.excluded.includes(c.name));
    assert.equal(c.days,c.name==="Mechelen"?334:365);
    assert.equal(c.timezone,"Europe/Brussels");
  }
});
test("All published clock tolerances preserve counts of transfers, including lost matches",()=>{
  assert.deepEqual(be.total.map(r=>r.base[3]),[5090,6438,6539,6539,6416,49]);
  assert.deepEqual(be.total.map(r=>r.trial[3]),[6481,6539,6539,6539,6539,6334]);
  assert.deepEqual(be.total.map(r=>r.lost[3]),[3,0,0,0,0,12]);
  assert.deepEqual(report.outsideThree.map(r=>r.marked),[57,0,0,0,0,204]);
  for(const [k,row] of be.total.entries()){
    assert.equal(row.n,be.days);
    assert.equal(row.n-row.trial[3],report.outsideThree[k].n);
    for(let i=0;i<4;i++){
      assert.equal(row.base[i]+row.gain[i]-row.lost[i],row.trial[i]);
      for(const field of ["base","trial","gain","lost"]){
        assert.equal(row[field][i],be.cities.reduce((v,c)=>v+c.events[k][field][i],0));
      }
    }
  }
});
