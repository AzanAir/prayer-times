import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Darululoom evening observations leave unobserved institutional columns empty",()=>{
 const rows=read("shadow45");
 assert.deepEqual(rows.map(r=>[r.start,r.days,r.exact,r.earlyOne]),[["2025-03-02",30,9,21],["2026-02-19",30,5,25]]);
 for(const r of rows){
  assert.equal(new URL(r.url).hostname,"darululoomkarachi.edu.pk");
  assert.equal(r.event,"isha");
  assert.equal(r.exact+r.earlyOne,r.days);
  assert.equal(r.solarWithin,r.days);
 }
 assert.equal(read("karachi").sample.events[2][0],0);
 for(const i of [3,5])assert.equal(read("tehran").sample.events[i][0],0);
});
