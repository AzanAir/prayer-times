import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const rows=JSON.parse(readFileSync(new URL("../site/calendar/review/ditib-relay.json",import.meta.url)));
test("2026 DİTİB calendar evidence includes partial and incompatible schedules",()=>{
 assert.deepEqual(rows.map(d=>d.days),[365,365,365,104]);
 for(const d of rows){
  assert.equal(Object.values(d.months).reduce((a,r)=>a+r.days,0),d.days);
  assert.equal(d.noon.within+d.noon.earlyHour+d.noon.other,d.days);
  for(const [i,c] of d.events.entries())for(let n=0;n<4;n++)
   assert.equal(Object.values(d.months).reduce((a,r)=>a+r.events[i][n],0),c[n]);
 }
 assert.equal(rows[1].lead30,365);
 assert.equal(rows[2].noon.earlyHour,31);
 assert.deepEqual(rows[2].march,{nearHour:186,exactHour:181});
 assert.equal(rows[3].summer,null);
});
test("Torcy is the only 2026 site with an active transition adjustment",()=>{
 const [f,h,t]=rows.map(r=>r.summer);
 for(const s of [f,h])assert.deepEqual(s.returnBase,s.returnTrial);
 assert.deepEqual([t.first,t.last,t.days,...t.changes],["2026-06-13","2026-06-30",184,-3,2]);
 assert.deepEqual(t.returnBase.map(c=>c[1]),[138,184,184,184,184,141]);
 assert.ok(t.returnTrial.every(c=>c[1]===184));
 assert.ok(t.loss.flat().every(n=>n===0));
});
