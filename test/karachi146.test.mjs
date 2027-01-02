import test from "node:test";
import assert from "node:assert/strict";
import report from "../site/calendar/review/karachi146.json" with {type:"json"};
import old from "../site/calendar/review/karachi126.json" with {type:"json"};
import added from "../site/calendar/review/karachi145.json" with {type:"json"};
test("Quetta adjustment remains a post-hoc contrast, original predictions unchanged",()=>{
 assert.deepEqual(report.thresholds,[1,3,15,60,120,180]);
 const prior=[...old.rows,...added.rows];
 assert.equal(report.rows.length,prior.length);
 for(const [i,r] of report.rows.entries()){
  assert.equal(r.city,prior[i].city);
  assert.deepEqual(r.controls[0].model,[prior[i].clocks[1],prior[i].clocks[4]]);
 }
 const q=report.rows.at(-1);
 assert.deepEqual(q.controls.map(c=>[c.seconds,...c.independent.map(s=>s.hits[1])]),[[0,0,0],[120,365,365],[180,0,0]]);
 assert.deepEqual(q.controls[1].model.map(s=>s.hits[3]),[366,366]);
 assert.deepEqual(report.rows.flatMap(r=>r.unusual.map(v=>[r.city,v.md])),[["Lahore","03-04"],["Lahore","10-11"]]);
});
