import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=id=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+id+".json",import.meta.url)));
const rows=read("jakim-region-replay");
test("JAKIM city and area tolerance tables retain the same 2026 dates and denominators",()=>{
 const year=rows.filter(r=>r.year===2026);
 assert.equal(new Set(year.map(r=>r.zone)).size,12);
 for(const r of year){
  const p=read("places").find(d=>d.name===r.zone&&d.method==="jakim");
  assert.deepEqual(r.city,p.events.map((e,i)=>[...e.slice(1),...p.windows[i]]));
  assert.deepEqual(r.area,read("jakim-direct").find(d=>d.zone===r.zone).events.map(e=>[e.exact,e.within,365,365]));
  if(!r.zone.startsWith("KTN"))assert.deepEqual(r.city,r.regional);
 }
});
test("Kelantan city angle change loses earlier matches at tighter limits",()=>{
 const k=rows.filter(r=>r.zone.startsWith("KTN"));
 assert.equal(new Set(k.map(r=>r.zone+r.year)).size,12);
 const sum=f=>k.reduce((a,r)=>a+f(r),0);
 assert.equal(sum(r=>r.days),4382);
 assert.equal(sum(r=>r.gain[3]),1251);
 assert.equal(sum(r=>r.lost[1]),67);
 assert.equal(sum(r=>r.lost[2]),231);
 for(const r of k){
  assert.deepEqual(r.regional.slice(0,5),r.city.slice(0,5));
  assert.equal(r.area[5][1],r.days);
  assert.equal(r.regional[5][3],r.days);
  for(let n=0;n<4;n++)assert.equal(r.city[5][n]+r.gain[n]-r.lost[n],r.regional[5][n]);
  assert.ok(r.areaLoss.every(c=>c.slice(1).every(n=>n===0)));
 }
});
