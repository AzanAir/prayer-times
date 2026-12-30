import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const load=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Amman 18-day paired calendar retains old and newly detected discrepancies",()=>{
 const r=load("jordan52"),prior=load("jordan48");
 assert.equal(new Set(r.fresh).size,7);
 assert.deepEqual(r.withinOne,[18,16,18,18,9,18]);
 assert.deepEqual(r.newTrial.map(t=>t[3]),[7,7,7,7,6,7]);
 const targets=prior.anomalies.filter(a=>a.date.startsWith("2026-02")&&a.key==="maghrib"||a.date.startsWith("2025-")&&a.key==="sunrise");
 assert.equal(targets.length,9);
 for(const a of targets){
  const pair=r.exceptions.find(p=>p.md===a.date.slice(5)&&p.key===a.key);
  assert.equal(pair.change,a.key==="sunrise"?50:pair.md==="02-28"?-11:-10);
 }
 assert.equal(r.exceptions.find(p=>p.md==="02-22").change,10);
 assert.ok(r.fresh.includes("2025-02-22"));
});
