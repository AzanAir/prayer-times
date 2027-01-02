import test from "node:test";
import assert from "node:assert/strict";
import matrix from "../site/calendar/review/moon149.json" with {type:"json"};
import pairs from "../site/calendar/review/moon123.json" with {type:"json"};
import white from "../site/calendar/review/moon140.json" with {type:"json"};
test("Same-site twilight matrix reproduces all 18 annual Isha controls before and after clock review",()=>{
 assert.equal(new Set(matrix.rows.map(r=>r.id)).size,6);
 for(const r of matrix.rows){
  const same=s=>s.id===r.id&&s.year===r.year;
  const g=pairs.rows.find(same),w=white.rows.find(same);
  assert.deepEqual(r.urls,[g.url,w.url,g.redUrl]);
  assert.equal(r.days,365);
  for(const [j,h] of [g.general,w.checked[0][5],g.red].entries()){
   assert.deepEqual(r.checked[j][j],h);
   assert.equal(h[1],365);
   assert.deepEqual(r.raw[j][j],[g.printed[5],w.raw[0][5],g.printedRed][j]);
  }
  assert.deepEqual(r.checked[0][2],g.cross);
  if(!w.corrected)assert.deepEqual(r.raw,r.checked);
  for(const row of r.checked)for(const hits of row){
   assert.equal(hits.length,4);
   assert.ok(hits.every((n,i)=>n>=0&&n<=365&&(!i||n>=hits[i-1])));
  }
 }
 assert.deepEqual(matrix.rows.map(r=>r.checked[0][1][3]),[228,365,365,217,157,178]);
});
