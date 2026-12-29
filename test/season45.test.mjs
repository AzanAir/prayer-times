import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const {total,rows,summer,standard,exceptions}=JSON.parse(readFileSync(new URL("../site/calendar/review/season45.json",import.meta.url)));
test("Cairo 2027 checks the six ESA columns in every month and both UTC offsets",()=>{
 assert.equal(total.days,365);
 assert.deepEqual([summer.days,standard.days],[182,183]);
 assert.deepEqual(rows.map(r=>r.days),[31,28,31,30,31,30,31,31,30,31,30,31]);
 assert.deepEqual(exceptions,[]);
 for(const group of [...rows,summer,standard,total]){
  for(const key of ["hits","physical"]){
   assert.equal(group[key].length,6);
   for(const [exact,...within] of group[key]){
    assert.ok(exact>=0&&exact<=group.days);
    assert.deepEqual(within,[group.days,group.days,group.days]);
   }
  }
 }
 for(const key of ["hits","physical"])for(let j=0;j<6;j++){
  assert.equal(total[key][j][0],rows.reduce((n,r)=>n+r[key][j][0],0));
  assert.equal(total[key][j][0],summer[key][j][0]+standard[key][j][0]);
 }
 assert.deepEqual(total.hits.map(v=>v[0]),[285,311,299,297,270,292]);
 assert.deepEqual(total.physical.map(v=>v[0]),[286,312,298,293,267,287]);
 assert.equal(Math.max(...total.peakSeconds),31.197);
});
